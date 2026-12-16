import { isly } from "../index"

describe("isly.number", () => {
	// TypeScript compile error if not working
	it("TypeScript narrowing", () => {
		const numberType = isly.number()
		const isNarrowingWorking: boolean | string | any = "garbage" as any
		if (numberType.is(isNarrowingWorking)) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const myNumber: number = isNarrowingWorking
		}
	})
	it(`isly.number().is`, () => {
		// This was needed before functions where implemented with closures.
		const type = isly.number()
		expect(type.is(13.37)).toBe(true)
		expect(type.flawed({})).toEqual({ name: "number" })
		const is = type.is.bind(type)
		expect(is(13.37)).toBe(true)
		const flawed = type.flawed.bind(type)
		expect(flawed({})).toEqual({ name: "number" })
	})
	it.each([
		[13.37, true],
		[NaN, false],
		[Infinity, false],
		[-Infinity, false]
	])("isly.number().is(%d) == %s", (input, expected) => expect(isly.number().is(input)).toEqual(expected))

	it.each([
		[0, 0],
		[42, 42],
		[NaN, undefined],
		[[], undefined],
		[null, undefined],
		[{}, undefined],
		["", undefined],
		[undefined, undefined],
		[false, undefined],
		[Infinity, undefined],
		[-Infinity, undefined]
	])("isly.number().get(%p)", (input, expected) => expect(isly.number().get(input)).toEqual(expected))

	it("isly.number().name", () => expect(isly.number().name).toEqual("number"))
	it("isly.number().flaw({})", () => expect(isly.number().flawed({})).toEqual({ name: "number" }))
	it.each([
		[13.37, true],
		[-13.37, false]
	])("isly.number('positive').is(%p) == %s", (input, expected) =>
		expect(isly.number("positive").is(input)).toEqual(expected)
	)
	it("isly.number('positive').flawed({})", () =>
		expect(isly.number("positive").flawed({})).toEqual({ name: "number", condition: ["positive"] }))
	it.each([
		[13.37, true],
		[-13.37, false]
	])("isly.number().restrict('positive').is(%p) == %s", (input, expected) =>
		expect(isly.number().restrict("positive").is(input)).toEqual(expected)
	)
	it("isly.number().restrict('positive').flawed({})", () =>
		expect(isly.number().restrict("positive").flawed({})).toEqual({ name: "number", condition: ["positive"] }))
	it.each([
		[13, true],
		[-13, false],
		[13.37, false],
		[-13.37, false]
	])('isly.number("positive").restrict("integer").is(%p) == %s', (input, expected) =>
		expect(isly.number("positive").restrict("integer").is(input)).toEqual(expected)
	)
	it('isly.number("positive").restrict("integer").flawed({})', () =>
		expect(isly.number("positive").restrict("integer").flawed({})).toEqual({
			name: "number",
			condition: ["positive", "integer"]
		}))
	it('isly.number("value", [1, 2, 3]).is(2) == true', () => expect(isly.number("value", [1, 2, 3]).is(2)).toEqual(true))
	it('isly.number("value", [1, 2, 3]).is(0) == false', () =>
		expect(isly.number("value", [1, 2, 3]).is(0)).toEqual(false))
	it('isly.number", "value<1 | 2 | 3>([1, 2, 3] as const).is(2) == true', () =>
		expect(isly.number<1 | 2 | 3>("value", [1, 2, 3] as const).is(2)).toEqual(true))
	it.each([
		[["negative"], -1, true],
		[["negative"], 1, false],
		[["minimum", 10], 10, true],
		[["minimum", 10], 9, false],
		[["greater", 10], 11, true],
		[["greater", 10], 10, false],
		[["maximum", 10], 10, true],
		[["maximum", 10], 11, false],
		[["less", 10], 9, true],
		[["less", 10], 10, false],
		[["range", 10, 20], 15, true],
		[["range", 10, 20], 21, false],
		[["within", 10, 20], 15, true],
		[["within", 10, 20], 20, false],
		[["value", 10, 20], 20, true],
		[["value", 10, 20], 15, false]
	] as const)("number restriction %p", (restriction, input, expected) =>
		expect(isly.number(...restriction).is(input)).toBe(expected)
	)
	it("custom restriction metadata", () => {
		const type = isly
			.number()
			.describe("Finite number")
			.restrict(value => value > 0, "positive", "Positive number", "Greater than zero")
		expect(type.is(1)).toBe(true)
		expect(type.is(-1)).toBe(false)
		expect(type.definition).toMatchObject({
			name: "Positive number",
			description: "Greater than zero",
			condition: ["positive"]
		})
	})
})
