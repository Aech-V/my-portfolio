const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function loadSource(entry, { mocks = {}, env = {}, globals = {} } = {}) {
    const cache = new Map();
    function load(file) {
        const absolute = path.resolve(file);
        if (cache.has(absolute)) return cache.get(absolute).exports;
        const mod = { exports: {} };
        cache.set(absolute, mod);
        const code = ts.transpileModule(fs.readFileSync(absolute, 'utf8'), {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
        }).outputText;
        function requireSource(name) {
            if (Object.hasOwn(mocks, name)) return mocks[name];
            if (name.startsWith('@/')) return load(path.join('src', name.slice(2)) + '.ts');
            if (name.startsWith('.')) return load(path.resolve(path.dirname(absolute), name) + '.ts');
            return require(name);
        }
        vm.runInNewContext(code, {
            require: requireSource, module: mod, exports: mod.exports,
            process: { env }, console, URL, Error, ...globals,
        }, { filename: absolute });
        return mod.exports;
    }
    return load(entry);
}
module.exports = { loadSource };
