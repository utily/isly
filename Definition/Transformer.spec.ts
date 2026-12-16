import { isly } from "../index"

describe("isly.Definition.Transformer", () => {
	interface TestObject1 {
		amount: number
		currency: string
		approved?: boolean
	}
	interface TestObject2 {
		amount: number
		currency: string
		approved: boolean[]
	}
	const objectNode = {
		name: "object node",
		nested: {
			amount: { condition: undefined, name: "number node" },
			currency: { condition: ["value: ['SEK', 'EUR']"], name: "string node" }
		}
	}
	const withApproved = (approved: Node): Node => ({ ...objectNode, nested: { ...objectNode.nested, approved } })
	it.each([
		{
			title: "optional boolean",
			definition: isly.object<TestObject1>({
				amount: isly.number(),
				currency: isly.string("value", ["SEK", "EUR"]),
				approved: isly.boolean().optional()
			}).definition,
			expected: withApproved({ condition: undefined, name: "boolean node" })
		},
		{
			title: "readonly optional object with boolean array",
			definition: isly
				.object<TestObject2>({
					amount: isly.number(),
					currency: isly.string("value", ["SEK", "EUR"]),
					approved: isly.boolean().array()
				})
				.optional()
				.readonly().definition,
			expected: withApproved({
				condition: undefined,
				name: "array node",
				nested: { values: { condition: undefined, name: "boolean node" } }
			})
		}
	] as const)("$title", ({ definition, expected }) => expect(transformer.transform(definition)).toEqual(expected))
})
type Node = { name: string; condition?: string[]; nested?: Record<string, Node | undefined> }
const transformer = isly.Definition.Transformer.create({
	boolean: (type: isly.Boolean.Definition): Node => ({ name: "boolean node", condition: type.condition }),
	number: (type: isly.Number.Definition): Node => ({ name: "number node", condition: type.condition }),
	string: (type: isly.String.Definition): Node => ({ name: "string node", condition: type.condition }),
	object: (type: isly.Object.Definition, transformer): Node => ({
		name: "object node",
		condition: type.condition,
		nested: Object.fromEntries(
			Object.entries(type.properties).map(([key, value]) => [key, transformer.transform(value)])
		)
	}),
	array: (type: isly.Array.Definition, transformer): Node => ({
		name: "array node",
		condition: type.condition,
		nested: { values: transformer.transform(type.base) }
	}),
	optional: (type: isly.Optional.Definition, transformer): Node => transformer.transform(type.base),
	readonly: (type: isly.Readonly.Definition, transformer): Node => transformer.transform(type.base)
})
