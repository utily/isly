import { isly } from "../index"

describe("isly.Flaw", () => {
	const type = isly.string()
	it.each([[{}, { name: "string" }]] as const)("flawed(%p) == %p", (value, expected) =>
		expect(type.flawed(value)).toEqual(expected)
	)
	it.each([[{}, true]] as const)("is(%p) == %p", (value, expected) =>
		expect(isly.Flaw.is(type.flawed(value))).toBe(expected)
	)
	it("nested flaws", () =>
		expect(isly.array(isly.number()).flawed([1, "invalid"])).toEqual({
			name: "number[]",
			flaws: [{ index: 1, name: "number" }]
		}))
})
