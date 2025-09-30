export class Parser {
	static parse(source) {
		const src = this.preprocess(source);
		const tokens = this.tokenize(src);
		const ctx = {tokens, pos: 0};
		const commands = [];
		while (!this.atEnd(ctx)) {
			const cmd = this.parseTopLevelCommand(ctx);
			if (cmd) commands.push(cmd);
			else break;
		}
		return commands;
	}

	static preprocess(s) {
		return s.replace(/\r\n?/g, '\n')
			.split('\n')
			.map(line => line.split(';')[0]) // strip comments
			.join('\n');
	}

	static tokenize(s) {
		const tokenRe = /(\[|\])|("(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)*')|([^\s\[\]]+)/g;
		const tokens = [];
		let m;
		while ((m = tokenRe.exec(s)) !== null) {
			tokens.push(m[1] || m[2] || m[3] || m[4]);
		}
		return tokens;
	}

	static atEnd(ctx) {return ctx.pos >= ctx.tokens.length;}
	static peek(ctx) {return ctx.tokens[ctx.pos];}
	static next(ctx) {return ctx.tokens[ctx.pos++];}

	static expect(ctx, expected) {
		const t = this.next(ctx);
		if (!t || t.toUpperCase() !== expected.toUpperCase()) {
			throw new Error(`Expected ${expected}, got ${t}`);
		}
		return t;
	}

	static isNumberToken(t) {return /^-?\d+(\.\d+)?$/.test(t);}

	static parseTopLevelCommand(ctx) {
		if (this.atEnd(ctx)) return null;
		const up = this.peek(ctx).toUpperCase();
		if (up === 'TO') return this.parseProc(ctx);
		return this.parseCommand(ctx);
	}

	static parseProc(ctx) {
		this.expect(ctx, 'TO');
		const name = this.next(ctx);
		const params = [];
		while (!this.atEnd(ctx)) {
			const tok = this.peek(ctx);
			if (tok.toUpperCase() === 'END') break;
			if (tok.startsWith(':')) {
				params.push(tok.slice(1));
				ctx.pos++;
			} else break;
		}
		const body = [];
		while (!this.atEnd(ctx)) {
			if (this.peek(ctx).toUpperCase() === 'END') {this.next(ctx); break;}
			body.push(this.parseCommand(ctx));
		}
		return {type: 'PROC', name, params, body};
	}

	static parseCommand(ctx) {
		if (this.atEnd(ctx)) return null;
		const token = this.next(ctx);
		const up = token.toUpperCase();
		if (up === 'REPEAT') {
			const times = this.parseValueToken(this.next(ctx));
			if (this.next(ctx) !== '[') throw new Error('REPEAT expects [');
			const body = this.parseBracketBlock(ctx);
			return {type: 'REPEAT', times, body};
		}
		const map = {
			FD: 'FD', FORWARD: 'FD',
			BK: 'BK', BACK: 'BK',
			RT: 'RT', RIGHT: 'RT',
			LT: 'LT', LEFT: 'LT',
			PU: 'PU', PENUP: 'PU',
			PD: 'PD', PENDOWN: 'PD',
			SETXY: 'SETXY',
			SETH: 'SETH', SETHEADING: 'SETH',
			HOME: 'HOME',
			CLEAR: 'CLEAR', CLEARSCREEN: 'CLEAR', CS: 'CLEAR',
			COLOR: 'COLOR', SETCOLOR: 'COLOR'
		};
		if (map[up]) {
			const type = map[up];
			if (['FD', 'BK', 'RT', 'LT', 'SETH'].includes(type)) {
				return {type, args: [this.parseValueToken(this.next(ctx))]};
			}
			if (type === 'SETXY') {
				return {type, args: [this.parseValueToken(this.next(ctx)), this.parseValueToken(this.next(ctx))]};
			}
			if (type === 'COLOR') {
				return {type, args: [this.parseValueToken(this.next(ctx))]};
			}
			return {type};
		}
		if (token === '[') return {type: 'BLOCK', body: this.parseBracketBlock(ctx)};
		if (this.isNumberToken(token)) return {type: 'NUMBER', value: parseFloat(token)};
		const args = [];
		while (!this.atEnd(ctx)) {
			const look = this.peek(ctx);
			if (look === '[' || look === ']') break;
			args.push(this.parseValueToken(this.next(ctx)));
		}
		return {type: token, args};
	}

	static parseValueToken(tok) {
		if (this.isNumberToken(tok)) return Number(tok);
		if (tok[0] === '"') return tok.slice(1);
		if (tok[0] === ':') return {var: tok.slice(1)};
		return tok;
	}

	static parseBracketBlock(ctx) {
		const body = [];
		while (!this.atEnd(ctx)) {
			if (this.peek(ctx) === ']') {this.next(ctx); break;}
			if (this.peek(ctx) === '[') {this.next(ctx); body.push({type: 'BLOCK', body: this.parseBracketBlock(ctx)}); continue;}
			body.push(this.parseCommand(ctx));
		}
		return body;
	}
}