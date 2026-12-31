const assert = require("assert");
// Exercise the game without the application's file transport.
require("../dist/src/utils/logger").default.clear();
const Game = require("../dist/src/models/cah/game").default;

async function testScores() {
    const sent = [];
    const game = new Game({ send: async (message) => sent.push(message) });
    const alice = { id: "a", tag: "Alice", toString: () => "Alice" };
    const bob = { id: "b", tag: "Bob", toString: () => "Bob" };
    const first = await game.addPlayer(alice);
    await game.addPlayer(bob);
    first.earnPoint();
    first.earnPoint();
    await game.playerLeave(alice.id);

    assert.deepStrictEqual(game.players.map((player) => player.id), [bob.id]);
    await game.sendScores();
    assert.strictEqual(sent.pop(), "**Scores:**\nAlice\t: 2\nBob\t: 0");

    const returning = await game.addPlayer(alice);
    assert.strictEqual(returning.points, 2);
    returning.earnPoint();
    await game.sendScores();
    assert.strictEqual(sent.pop(), "**Scores:**\nAlice\t: 3\nBob\t: 0");

    await game.playerLeave(alice.id);
    await game.playerLeave(bob.id);
    await game.sendScores();
    assert.strictEqual(sent.pop(), "**Scores:**\nAlice\t: 3\nBob\t: 0");
}

testScores().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
