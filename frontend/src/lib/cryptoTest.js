import * as c from "./crypto.js";

export async function selfTest() {
  const results = [];
  const check = (name, ok) => results.push((ok ? "PASS  " : "FAIL  ") + name);

  const start = performance.now();
  const a = await c.deriveFromPassword("Test@Example.com", "my secret password");
  const b = await c.deriveFromPassword("test@example.com", "my secret password");
  const wrong = await c.deriveFromPassword("test@example.com", "another password");
  const seconds = ((performance.now() - start) / 3000).toFixed(2);

  check("login code is 64 characters", a.loginCode.length === 64);
  check("same password gives the same login code", a.loginCode === b.loginCode);
  check("different password gives a different code", a.loginCode !== wrong.loginCode);

  // vault key and Box 1 (password)
  const vault = await c.generateVaultKey();
  const box1 = await c.lockVaultKey(vault, a.lockKey);
  const secretText = await c.encryptText(vault, "hello memories");

  const opened = await c.unlockVaultKey(box1, b.lockKey);
  check("Box 1 opens with the right password",
    (await c.decryptText(opened, secretText)) === "hello memories");

  let wrongFailed = false;
  try {
    await c.unlockVaultKey(box1, wrong.lockKey);
  } catch {
    wrongFailed = true;
  }
  check("Box 1 stays shut with the wrong password", wrongFailed);

  // Box 2 (recovery key)
  const recovery = c.generateRecoveryKey();
  check("recovery key has the right shape",
    /^([A-Z2-9]{4}-){7}[A-Z2-9]{4}$/.test(recovery));

  const box2 = await c.lockVaultKey(vault, await c.recoveryLockKey(recovery));
  const typed = recovery.toLowerCase().replace(/-/g, " ");
  const opened2 = await c.unlockVaultKey(box2, await c.recoveryLockKey(typed));
  check("Box 2 opens with the recovery key (typed any way)",
    (await c.decryptText(opened2, secretText)) === "hello memories");

  // photos (bytes)
  const fakePhoto = crypto.getRandomValues(new Uint8Array(5000));
  const lockedPhoto = await c.encryptBytes(vault, fakePhoto);
  const backPhoto = await c.decryptBytes(vault, lockedPhoto);
  check("photo bytes lock and unlock correctly",
    backPhoto.length === 5000 && backPhoto.every((v, i) => v === fakePhoto[i]));

  lockedPhoto[100] = lockedPhoto[100] ^ 1;
  let tamperFailed = false;
  try {
    await c.decryptBytes(vault, lockedPhoto);
  } catch {
    tamperFailed = true;
  }
  check("a changed photo is detected and refused", tamperFailed);

  results.push("");
  results.push("Password step took about " + seconds + " seconds each time");
  const text = results.join("\n");
  console.log(text);
  return text.includes("FAIL") ? "SOME TESTS FAILED" : "ALL TESTS PASSED";
}