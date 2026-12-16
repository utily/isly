import { isly } from "../index"

describe("isly.string", () => {
	const quotedString = isly.string("value", /^'.*'$/)
	// TypeScript compile error if not working
	it("type narrowing isly.string()", () => {
		const type = isly.string()
		const value: boolean | string | any = true as any
		if (type.is(value)) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const data: string = value
		}
	})
	it('type narrowing isly.string("value", "A")', () => {
		const type = isly.string("value", "A")
		const value: boolean | string | any = true as any
		if (type.is(value)) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const data: "A" = value
		}
	})
	it('type narrowing isly.string("value", "A", "B()', () => {
		const type = isly.string("value", "A", "B")
		const value: boolean | string | any = true as any
		if (type.is(value)) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const data: "A" | "B" = value
		}
	})
	it("should work with array without unpacking", () => {
		const values = ["A", "B", "C"] as const
		type Value = (typeof values)[number]
		const type = isly.string<Value>("value", values)
		expect(values.reduce((result, v) => result && type.is(v), true)).toBe(true)
	})
	it.each([["42", true]])("generic is(%p) == %p", (value, expected) => expect(isly.string().is(value)).toBe(expected))
	it.each([[42, { name: "string" }]] as const)("generic flawed(%p) == %p", (value, expected) =>
		expect(isly.string().flawed(value)).toEqual(expected)
	)
	it("literal", () => {
		expect(isly.string("value", ["42", "43"]).is("43")).toBe(true)
		const type = isly.string("value", "42")
		expect(type.is("42")).toBe(true)
		expect(type.is("43")).toBe(false)
		expect(type.is("")).toBe(false)
		expect(type.flawed(42)).toEqual({ name: "'42'", condition: ["value: '42'"] })
		expect(isly.string("value", ["42", "43"]).flawed("44")).toEqual({
			name: "('42' | '43')",
			condition: ["value: ['42', '43']"]
		})
	})
	it.each([
		["'42'", true],
		["42", false]
	])("regexp-simple is(%p) == %p", (value, expected) => expect(quotedString.is(value)).toBe(expected))
	it.each([[42, { name: "string", condition: ["value: /^'.*'$/"] }]] as const)(
		"regexp-simple flawed(%p) == %p",
		(value, expected) => expect(quotedString.flawed(value)).toEqual(expected)
	)
	it("regexp-selector", () => {
		const type = isly.string("value", /^((^|(?<!^)\.)[a-zA-Z]\w*|(\[\d+\]))*$/)
		expect(type.is("created")).toBe(true)
		expect(type.is("created")).toBe(true)
		expect(type.is("prop.subProp")).toBe(true)
		expect(type.is("prop[1]")).toBe(true)
		expect(type.is("prop[1]")).toBe(true)
		expect(type.is("[12][45]")).toBe(true)
		expect(type.is(".42")).toBe(false)
	})
	it("predicate", () => {
		const type = isly.string().restrict(v => v.length == 5, "length: 5")
		expect(type.is("13.37")).toBe(true)
		expect(type.is("42")).toBe(false)
		expect(type.flawed("42")).toEqual({ name: "string", condition: ["length: 5"] })
		expect(isly.string("length", "value", 5).flawed("42")).toEqual({ name: "string", condition: ["length.value: 5"] })
	})
	it('isly.string("value", "SE", "FI", "DE").prune("SE") == "SE"', () =>
		expect(isly.string("value", "SE", "FI", "DE").prune("SE")).toEqual("SE"))
})
