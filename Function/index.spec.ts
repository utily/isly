import { isly } from "../index"

describe("isly.function()", () => {
	const type = isly.function()
	it.each([
		[
			function test() {
				return 0
			},
			true
		],
		[() => 0, true],
		[null, false],
		[undefined, false]
	])("is(%p) == %p", (value, expected) => expect(type.is(value)).toBe(expected))
	it.each([[undefined, { name: "function" }]] as const)("flawed(%p) == %p", (value, expected) =>
		expect(type.flawed(value)).toEqual(expected)
	)
})
