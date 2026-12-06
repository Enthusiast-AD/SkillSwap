import { prisma } from '../db/index.js';
import bcrypt from 'bcryptjs';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Change the current user's password (requires the current password).
const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) throw new ApiError(404, "User not found");

    // Google-only accounts have no password set.
    if (!user.password) {
        throw new ApiError(400, "This account uses Google sign-in and has no password to change.");
    }

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) throw new ApiError(401, "Current password is incorrect");

    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id: req.user.id }, data: { password: hashed } });

    res.json(new ApiResponse(200, { ok: true }, "Password updated successfully"));
});

const getProfile = asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { skills: true }
    });
    
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const { password, ...safeUser } = user;
    res.json(new ApiResponse(200, { ...safeUser, hasPassword: Boolean(password) }, "User profile fetched successfully"));
});

const updateProfile = asyncHandler(async (req, res) => {
    const { bio, skillsToTeach, skillsToLearn } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Diff skills by type atomically so existing Session.skillId references are preserved.
    const updatedUser = await prisma.$transaction(async (tx) => {
        if (bio !== undefined) {
            await tx.user.update({
                where: { id: req.user.id },
                data: { bio }
            });
        }

        const existingSkills = await tx.skill.findMany({
            where: { userId: req.user.id }
        });

        const syncSkillsForType = async (incoming, type) => {
            if (!Array.isArray(incoming)) return;
            const desiredNames = [...new Set(incoming.map((raw) => String(raw).trim()).filter(Boolean))];
            const desiredLower = new Set(desiredNames.map((n) => n.toLowerCase()));
            const currentOfType = existingSkills.filter((s) => s.type === type);
            const currentLower = new Set(currentOfType.map((s) => s.name.toLowerCase()));

            const toDeleteIds = currentOfType
                .filter((s) => !desiredLower.has(s.name.toLowerCase()))
                .map((s) => s.id);
            const toCreate = desiredNames
                .filter((name) => !currentLower.has(name.toLowerCase()))
                .map((name) => ({ userId: req.user.id, name, type }));

            if (toDeleteIds.length > 0) {
                await tx.skill.deleteMany({ where: { id: { in: toDeleteIds } } });
            }
            if (toCreate.length > 0) {
                await tx.skill.createMany({ data: toCreate });
            }
        };

        await syncSkillsForType(skillsToTeach, 'TEACH');
        await syncSkillsForType(skillsToLearn, 'LEARN');

        return tx.user.findUnique({
            where: { id: req.user.id },
            include: { skills: true }
        });
    });

    const { password, ...safeUpdated } = updatedUser;
    res.json(new ApiResponse(200, { ...safeUpdated, hasPassword: Boolean(password) }, "Profile updated successfully"));
});

const getPublicProfile = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        bio: true,
        avatar: true,
        credits: true,
        createdAt: true,
        skills: {
          select: { id: true, name: true, type: true, category: true }
        }
      }
    });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    res.json(new ApiResponse(200, user, "Public profile fetched successfully"));
});

export { getProfile, updateProfile, getPublicProfile, changePassword };
