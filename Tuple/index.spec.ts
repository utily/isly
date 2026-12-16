import { isly } from "../index"

describe("isly.tuple", () => {
	// TypeScript compile error if not working
	it("type narrowing", () => {
		type TestTuple = [string, number]
		// With generic provided
		isly.tuple<TestTuple>(isly.string(), isly.number())
		// without:
		const type = isly.tuple(isly.string(), isly.number())
		const value: boolean | string | any = "garbage" as any
		if (type.is(value)) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const data: TestTuple = value
		}
	})
	it.each([
		{ value: [], expected: false },
		{ value: ["foo", "bar"], expected: true },
		{ value: [5, "bar"], expected: false },
		{ value: undefined, expected: false }
	])("is [string, string] $value", ({ value, expected }) =>
		expect(isly.tuple(isly.string(), isly.string()).is(value)).toBe(expected)
	)
	it.each([
		{
			value: [],
			expected: {
				name: "[string, string]",
				flaws: [
					{ index: 0, name: "string" },
					{ index: 1, name: "string" }
				]
			}
		},
		{ value: ["foo", "bar"], expected: false },
		{ value: [5, "bar"], expected: { name: "[string, string]", flaws: [{ index: 0, name: "string" }] } },
		{
			value: undefined,
			expected: {
				name: "[string, string]",
				flaws: [
					{ index: 0, name: "string" },
					{ index: 1, name: "string" }
				]
			}
		}
	])("flawed [string, string] $value", ({ value, expected }) =>
		expect(isly.tuple(isly.string(), isly.string()).flawed(value)).toEqual(expected)
	)
	it("[object, string] prune", () => {
		type User = { email: string }
		const userStringTuple = isly
			.tuple(isly.object<User>({ email: isly.string() }), isly.string())
			.prune([{ email: `test@example.com`, password: "shouldBeSecret" } as User, "abc"])
		expect(userStringTuple).toHaveLength(2)
		expect(userStringTuple?.[0]).toHaveProperty("email")
		expect(userStringTuple?.[0]).not.toHaveProperty("password")
		expect(userStringTuple?.[1]).toEqual("abc")
		expect(isly.tuple(isly.string(), isly.number()).prune(["value", "invalid"])).toBeUndefined()
	})
})
