import { isly } from "../index"

describe("isly.any", () => {
	// TypeScript compile error if not working
	it("type narrowing", () => {
		const type = isly.any()
		const value: boolean | string | any = "garbage" as any
		if (type.is(value)) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const data: { a: 1 } = value
		}
	})
	const type = isly.any()
	it.each([
		["42", true],
		[null, false],
		[undefined, false]
	])("is(%p) == %p", (value, expected) => expect(type.is(value)).toBe(expected))
	it.each([[undefined, { name: "any" }]] as const)("flawed(%p) == %p", (value, expected) =>
		expect(type.flawed(value)).toEqual(expected)
	)
})
