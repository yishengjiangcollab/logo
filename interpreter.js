export class Interpreter {
	constructor(turtle) {
		this.turtle = turtle;
	}

	runCommands(commands, env = {}) {
		for (const cmd of commands) {
			this.exec(cmd, env);
		}
	}

	exec(cmd, env) {
		switch (cmd.type) {
			case 'FD': this.turtle.forward(this.valueOf(cmd.args[0], env)); break;
			case 'BK': this.turtle.back(this.valueOf(cmd.args[0], env)); break;
			case 'RT': this.turtle.right(this.valueOf(cmd.args[0], env)); break;
			case 'LT': this.turtle.left(this.valueOf(cmd.args[0], env)); break;
			case 'PU': this.turtle.pu(); break;
			case 'PD': this.turtle.pd(); break;
			case 'SETXY': this.turtle.setxy(this.valueOf(cmd.args[0], env), this.valueOf(cmd.args[1], env)); break;
			case 'SETH': this.turtle.seth(this.valueOf(cmd.args[0], env)); break;
			case 'HOME': this.turtle.home(); break;
			case 'CLEAR': this.turtle.clear(); break;
			case 'COLOR': this.turtle.setColor(this.valueOf(cmd.args[0], env)); break;
			case 'REPEAT':
				const times = this.valueOf(cmd.times, env);
				for (let i = 0;i < times;i++) this.runCommands(cmd.body, env);
				break;
			case 'PROC':
				env.procs = env.procs || {};
				env.procs[cmd.name] = cmd;
				break;
			default:
				// Procedure call?
				if (env.procs && env.procs[cmd.type]) {
					const proc = env.procs[cmd.type];
					const newEnv = {...env};
					proc.params.forEach((p, i) => {newEnv[p] = this.valueOf(cmd.args[i], env);});
					this.runCommands(proc.body, newEnv);
				}
		}
	}

	valueOf(x, env) {
		if (x == null) return 0;
		if (typeof x === 'number') return x;
		if (typeof x === 'string') return x;
		if (typeof x === 'object' && x.var) return env[x.var] || 0;
		return 0;
	}
}