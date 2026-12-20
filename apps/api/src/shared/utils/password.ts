/* import * as argon2 from "argon2";

const options: argon2.Options = {
  type: argon2.argon2id,
  memoryCost: 19456, // 19 MiB
  timeCost: 2,
  parallelism: 1
};

export async function hashPassword(
  password: string
): Promise<string> {
  return argon2.hash(password, options);
}

export async function verifyPassword(
  passwordHash: string,
  password: string
): Promise<boolean> {
  return argon2.verify(passwordHash, password);
} */