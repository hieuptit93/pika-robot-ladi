const Customer = require('./Customer');
const Order = require('./Order');
const Product = require('./Product');
const Shipment = require('./Shipment');
const User = require('./User');
const FormOrderConfig = require('./FormOrderConfig');

module.exports = {
  Customer,
  Order,
  Product,
  Shipment,
  User,
  FormOrderConfig,
  Voucher: require('./Voucher'),
};
