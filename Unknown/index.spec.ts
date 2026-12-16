import { isly } from "../index"

describe("isly.unknown()", () => {
	it("TypeScript narrowing", () => {
		const unknown = isly.unknown()

		const narrowingUnknown = "garbage" as unknown
		if (unknown.is(narrowingUnknown)) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const t: unknown = narrowingUnknown
		}
		const narrowingAny = "garbage" as any
		if (unknown.is(narrowingAny)) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const t: unknown = narrowingAny
		}
	})
	const type = isly.unknown()
	it.each([
		["42", true],
		[null, false],
		[undefined, false]
	])("is(%p) == %p", (value, expected) => expect(type.is(value)).toEqual(expected))
	it.each([[undefined, { name: "unknown" }]] as const)("flawed(%p) == %p", (value, expected) =>
		expect(type.flawed(value)).toEqual(expected)
	)
	it.each([[42, 42]] as const)("get(%p) == %p", (value, expected) => expect(type.get(value)).toEqual(expected))
})
