import mongoose from 'mongoose';

const stockSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Stock name is required'],
      unique: true,
      uppercase: true,
      trim: true,
      validate: {
        validator: function (v) {
          return /^[A-Z]{1,5}$/.test(v);
        },
        message: 'Stock name must be 1-5 uppercase letters only',
      },
    },
    price: {
      type: Number,
      required: true,
      default: function () {
        // INR range ~₹100 - ₹5,100
        return parseFloat((Math.random() * 5000 + 100).toFixed(2));
      },
    },
    previousPrice: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

const Stock = mongoose.model('Stock', stockSchema);

export default Stock;

