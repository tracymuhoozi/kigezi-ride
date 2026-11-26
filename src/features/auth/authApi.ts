
export const DEMO_OTP = '123456';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function sendOtp(phone: string): Promise<void> {
  await wait(800);
  console.log(`[demo] OTP for ${phone} is ${DEMO_OTP}`);
}

export async function verifyOtp(phone: string, code: string): Promise<{ phone: string }> {
  await wait(800);
  if (code !== DEMO_OTP) {
    throw new Error('Incorrect code. Please try again.');
  }
  return { phone };
}