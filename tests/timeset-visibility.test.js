const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../src/Resources/public/src/js/c4g_brick_reservation.js'), 'utf8');
const context = { window: {}, document: {}, console, setTimeout };
vm.createContext(context);
vm.runInContext(source.split('// Initial call to handle brick conditions after page load')[0], context);

function fixture(hiddenTime = false, hasRadio = true) {
    function element() {
        return { hidden: true, removeAttribute(name) { if (name === 'hidden') this.hidden = false; } };
    }
    const wrapper = element();
    const input = element();
    const outerLabel = element();
    const inner = element();
    const label = element();
    const unrelated = element();
    const group = {
        classList: { contains: name => name === 'c4g-hide-field' && hiddenTime },
        querySelector(selector) {
            return {
                '.c4g__form-radio-group_wrapper': wrapper,
                '.c4g__form-radio-group_wrapper > input[type="hidden"]': input,
                '.c4g__form-radio-group_label': outerLabel,
                '.c4g__form-radio-group_label > .c4g__form-group': inner,
                '.c4g__form-radio-group_label > .c4g__form-group > .c4g__form-label': label
            }[selector] || null;
        }
    };
    wrapper.closest = () => group;
    const radioGroup = {
        closest: () => wrapper,
        querySelector: () => hasRadio ? {} : null
    };
    return { radioGroup, nodes: [wrapper, input, outerLabel, inner, label], unrelated };
}

test('only restores the active object time group with radio buttons', () => {
    const active = fixture();
    context.restoreObjectTimeGroup(active.radioGroup, { value: '7' }, '7');
    assert.ok(active.nodes.every(node => !node.hidden));
    assert.equal(active.unrelated.hidden, true);

    for (const [select, objectId, item] of [
        [{ value: '8' }, '7', fixture()],
        [null, '7', fixture()],
        [{ value: '7' }, '7', fixture(true)],
        [{ value: '7' }, '7', fixture(false, false)]
    ]) {
        context.restoreObjectTimeGroup(item.radioGroup, select, objectId);
        assert.ok(item.nodes.every(node => node.hidden));
    }
});