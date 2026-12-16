import { isly } from "../index"

describe("isly.null()", () => {
	it("TypeScript narrowing", () => {
		const value = "garbage" as unknown
		if (isly.null().is(value)) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const data: null = value
		}
	})
	const type = isly.null()
	it.each([
		[null, true],
		[42, false],
		[undefined, false]
	])("is(%p) == %p", (value, expected) => expect(type.is(value)).toEqual(expected))
	it.each([[42, { name: "null" }]] as const)("flawed(%p) == %p", (value, expected) =>
		expect(type.flawed(value)).toEqual(expected)
	)
	it.each([
		["42", undefined],
		[null, null]
	])("prune(%p) == %p", (value, expected) => expect(type.prune(value)).toEqual(expected))
})
