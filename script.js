import {Parser} from './parser.js';
import {Turtle} from './turtle.js';
import {Interpreter} from './interpreter.js';



// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
	const canvas = document.getElementById('canvas');
	const ctx = canvas.getContext('2d');
	const editor = document.getElementById('code');
	const turtle = new Turtle(ctx, canvas.width, canvas.height);
	const interpreter = new Interpreter(turtle);

	editor.oninput = run;
	run();
	function run() {
		turtle.clear();
		const code = editor.value;
		const ast = Parser.parse(code);
		interpreter.runCommands(ast);
	}
});