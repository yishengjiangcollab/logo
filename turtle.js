export class Turtle {
	constructor(ctx, width, height) {
		this.ctx = ctx;
		this.width = width;
		this.height = height;
		this.x = width / 2;
		this.y = height / 2;
		this.angle = 0;
		this.penDown = true;
		this.color = 'black';
		this.clear();
	}

	clear() {
		this.ctx.fillStyle = 'white';
		this.ctx.fillRect(0, 0, this.width, this.height);
		this.ctx.strokeStyle = this.color;
		this.ctx.lineWidth = 2;
	}

	forward(dist) {
		const rad = this.angle * Math.PI / 180;
		const nx = this.x + dist * Math.cos(rad);
		const ny = this.y - dist * Math.sin(rad);
		if (this.penDown) {
			this.ctx.beginPath();
			this.ctx.moveTo(this.x, this.y);
			this.ctx.lineTo(nx, ny);
			this.ctx.strokeStyle = this.color;
			this.ctx.stroke();
		}
		this.x = nx;
		this.y = ny;
	}

	back(dist) {
		this.forward(-dist);
	}

	right(deg) {
		this.angle -= deg;
	}

	left(deg) {
		this.angle += deg;
	}

	pu() {
		this.penDown = false;
	}

	pd() {
		this.penDown = true;
	}

	setxy(x, y) {
		this.x = x;
		this.y = this.height - y;
	}

	seth(a) {
		this.angle = a;
	}

	home() {
		this.x = this.width / 2;
		this.y = this.height / 2;
		this.angle = 0;
	}

	setColor(c) {
		this.color = c;
	}

	getState() {
		return {
			x: this.x,
			y: this.y,
			angle: this.angle,
			penDown: this.penDown,
			color: this.color
		};
	}
}