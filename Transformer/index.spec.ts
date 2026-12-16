import { isly } from "../index"

describe("Transformer", () => {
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
	it.each([
		[
			isly.object<TestObject1>({
				amount: isly.number(),
				currency: isly.string("value", ["SEK", "EUR"]),
				approved: isly.boolean().optional()
			}),
			{ ...objectNode, nested: { ...objectNode.nested, approved: { condition: undefined, name: "boolean node" } } }
		],
		[
			isly
				.object<TestObject2>({
					amount: isly.number(),
					currency: isly.string("value", ["SEK", "EUR"]),
					approved: isly.boolean().array()
				})
				.optional()
				.readonly(),
			{
				...objectNode,
				nested: {
					...objectNode.nested,
					approved: {
						condition: undefined,
						name: "array node",
						nested: { values: { condition: undefined, name: "boolean node" } }
					}
				}
			}
		]
	] as const)("transform", (type, expected) => expect(transformer.transform(type)).toEqual(expected))
})
type Node = { name: string; condition?: string[]; nested?: Record<string, Node | undefined> }
const transformer = isly.Transformer.create({
	boolean: (type: isly.Boolean): Node => ({ name: "boolean node", condition: type.condition }),
	number: (type: isly.Number): Node => ({ name: "number node", condition: type.condition }),
	string: (type: isly.String): Node => ({ name: "string node", condition: type.condition }),
	object: (type: isly.Object, transformer): Node => ({
		name: "object node",
		condition: type.condition,
		nested: Object.fromEntries(
			Object.entries(type.properties).map(([key, value]) => [key, transformer.transform(value)])
		)
	}),
	array: (type: isly.Array, transformer): Node => ({
		name: "array node",
		condition: type.condition,
		nested: { values: transformer.transform(type.base) }
	}),
	optional: (type: isly.Optional, transformer): Node => transformer.transform(type.base),
	readonly: (type: isly.Readonly, transformer): Node => transformer.transform(type.base)
})
