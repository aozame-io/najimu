# The model of the search by meaning

`search.meaning` of [`@najimu/docs`](https://github.com/aozame-io/najimu/tree/main/packages/docs#search-by-meaning) gets these files, by the commit, while it builds a site.

**Do not delete this branch, and do not merge it.** Published versions of `@najimu/docs` read from it. A new model goes on top as another commit. It is on a branch of its own so that the files stay out of the history of `main`.

It is [bekko-embedding-v1-a8m](https://huggingface.co/hotchpotch/bekko-embedding-v1-a8m) by hotchpotch (MIT License), made smaller with `scripts/searchModel.ts`: the table of words is apart from the model, has only the words of Japanese and Chinese and the most usual ones in Latin letters, and takes 4 bits for each value.

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
