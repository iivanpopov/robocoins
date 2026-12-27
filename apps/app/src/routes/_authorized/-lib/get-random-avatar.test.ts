import { expect, it } from "vite-plus/test"

import { getRandomAvatar } from "./get-random-avatar"

it("Should select avatars across the full range of random values", () => {
  expect(getRandomAvatar(0)).toBe("skull")
  expect(getRandomAvatar(0.5)).toBe("cold")
  expect(getRandomAvatar(0.999999)).toBe("cat")
})
