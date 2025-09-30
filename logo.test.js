import {Parser} from './parser.js';
import {Interpreter} from './interpreter.js';
import {Turtle} from './turtle.js';
class MockCanvas {
	constructor() {
		this.calls = [];
		this.fillStyle = '';
		this.strokeStyle = '';
	}

	beginPath() {this.calls.push(['beginPath']);}
	moveTo(x, y) {this.calls.push(['moveTo', x, y]);}
	lineTo(x, y) {this.calls.push(['lineTo', x, y]);}
	stroke() {this.calls.push(['stroke']);}
	fillRect(x, y, w, h) {this.calls.push(['fillRect', x, y, w, h]);}
}

describe('Logo Parser', () => {
	test('parses simple forward command', () => {
		const ast = Parser.parse('FD 100');
		expect(ast).toEqual([
			{type: 'FD', args: [100]}
		]);
	});

	test('parses repeat command', () => {
		const ast = Parser.parse('REPEAT 4 [ FD 100 RT 90 ]');
		expect(ast).toEqual([{
			type: 'REPEAT',
			times: 4,
			body: [
				{type: 'FD', args: [100]},
				{type: 'RT', args: [90]}
			]
		}]);
	});

	test('parses procedure definition', () => {
		const ast = Parser.parse('TO SQUARE :SIZE\nREPEAT 4 [ FD :SIZE RT 90 ]\nEND');
		expect(ast).toEqual([{
			type: 'PROC',
			name: 'SQUARE',
			params: ['SIZE'],
			body: [{
				type: 'REPEAT',
				times: 4,
				body: [
					{type: 'FD', args: [{var: 'SIZE'}]},
					{type: 'RT', args: [90]}
				]
			}]
		}]);
	});
});

describe('Logo Interpreter Integration', () => {
	let mockCtx, turtle, interpreter;

	beforeEach(() => {
		mockCtx = new MockCanvas();
		turtle = new Turtle(mockCtx, 600, 600);
		interpreter = new Interpreter(turtle);
	});

	test('draws a square', () => {
		const code = 'REPEAT 4 [ FD 100 RT 90 ]';
		const ast = Parser.parse(code);
		interpreter.runCommands(ast);

		// Verify canvas operations
		expect(mockCtx.calls).toContainEqual(['beginPath']);
		expect(mockCtx.calls).toContainEqual(['moveTo', 300, 300]); // Starting point
		expect(mockCtx.calls.filter(c => c[0] === 'lineTo').length).toBe(4); // 4 lines
	});

	test('procedure execution', () => {
		const code = `
            TO SQUARE :SIZE
            REPEAT 4 [ FD :SIZE RT 90 ]
            END
            SQUARE 50
        `;
		const ast = Parser.parse(code);
		interpreter.runCommands(ast);

		// Verify square was drawn
		expect(mockCtx.calls.filter(c => c[0] === 'lineTo').length).toBe(4);
	});
});