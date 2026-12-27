import bcrypt from 'bcryptjs';
import { UniqueConstraintError } from 'sequelize';
import { z } from 'zod';
import grants from '../../constants/permissions.cjs';

const adminInput = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  displayName: z.string().trim().min(2).max(100),
  password: z
    .string()
    .refine((value) => Array.from(value).length >= 12 && Buffer.byteLength(value, 'utf8') <= 72),
});

export function validateAdminInput(input) {
  const parsed = adminInput.safeParse(input);
  if (!parsed.success)
    throw new Error('Cần email hợp lệ, tên hiển thị và mật khẩu từ 12 ký tự đến 72 byte UTF-8.');
  return parsed.data;
}

export async function createAdmin(
  database,
  { User, UserProfile, Role, UserRole },
  credentials,
  options = {},
) {
  const { email, displayName, password } = validateAdminInput(credentials);
  const passwordHash = await bcrypt.hash(password, 12);

  async function create(transaction) {
    const role = await Role.findOne({
      where: { name: 'ADMIN' },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const permissions =
      role &&
      (await role.getPermissions({
        attributes: ['name'],
        joinTableAttributes: [],
        transaction,
      }));
    if (
      !role ||
      grants.ADMIN.some((name) => !permissions.some((permission) => permission.name === name))
    ) {
      throw new Error('Vai trò ADMIN hoặc quyền hệ thống chưa sẵn sàng.');
    }
    if (await User.findOne({ where: { email }, attributes: ['id'], transaction })) {
      throw new Error('Email đã được sử dụng. Tài khoản hiện có không bị thay đổi quyền.');
    }
    const user = await User.create({ email, passwordHash }, { transaction });
    await UserProfile.create({ userId: user.id, displayName }, { transaction });
    await UserRole.create({ userId: user.id, roleId: role.id }, { transaction });
    return { id: user.id, code: user.code };
  }

  try {
    if (options.transaction) return await create(options.transaction);
    return await database.transaction(create);
  } catch (error) {
    if (error instanceof UniqueConstraintError && Object.hasOwn(error.fields ?? {}, 'email')) {
      throw new Error('Email đã được sử dụng.', { cause: error });
    }
    throw error;
  }
}
