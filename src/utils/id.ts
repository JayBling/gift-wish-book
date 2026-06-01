let counter = 0;
const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function randomStr(len: number): string {
  let result = '';
  for (let i = 0; i < len; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function generateId(): string {
  counter++;
  const timestamp = Date.now().toString(36);
  const random = randomStr(8);
  return `${timestamp}-${random}-${counter}`;
}
