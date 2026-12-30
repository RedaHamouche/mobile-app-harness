globalThis.rules = []
for (const file of ['agents','core','server','client','practice','cases']) require('./data/' + file + '.js')
require('./book.js')
