import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import test from 'node:test';
import TextPrompt from '../dist/prompt/elements/text.js';

for (const [columns, rows] of [[80, 0], [30, 1], [14, 2]]) {
  test(`edit after a validation error in ${columns} columns`, async () => {
    const stdin = new PassThrough();
    const stdout = new PassThrough();
    stdout.columns = columns;
    const prompt = new TextPrompt({
      stdin, stdout, label: 'dir', message: 'Project?',
      validate: value => value === './' ? 'Directory is not empty!' : true,
    });
    try {
      stdin.write('./');
      await prompt.submit();
      assert.match(stdout.read().toString(), /Directory is not empty!/);

      stdin.write('a');
      const redraw = stdout.read().toString();
      assert.deepEqual(redraw.match(/\x1b\[\d+B/g) || [], rows ? [`\x1b[${rows}B`] : []);
      assert.doesNotMatch(redraw, /Directory is not empty!/);
      assert.equal(prompt.value, './a');
    } finally {
      prompt.close();
    }
  });
}
