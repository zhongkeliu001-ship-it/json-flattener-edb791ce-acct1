[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/zhongkeliu001-ship-it/json-flattener-edb791ce-acct1/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/zhongkeliu001-ship-it/json-flattener-edb791ce-acct1/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

# Fastest Nested JSON Flattener to Dotted CSV (acct1)

`main.ts` (Node, standard library only) reads the single
`/input/<id>.in` file — a JSON array of nested row objects — flattens
each row into dotted-path columns (`a.b.c`), and writes
`/output/<id>.out` as CSV with a header row. `MAKEFUN_INPUT_DIR` /
`MAKEFUN_OUTPUT_DIR` override the input/output directories.

Method (acct1 route): a null-prototype object serves as the column
registry (so `__proto__` and `constructor` are plain keys), rows are
walked recursively into sparse flat arrays, and each output line is
assembled from comma runs so empty cells cost almost nothing.

## License

MIT — see [LICENSE](LICENSE).
