const mongoose = require('mongoose');
const { Schema } = mongoose;

const TimeEntrySchema = new Schema(
  {
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      validate: {
        validator: function (value) {
          if (!value) return true; // faz sentido isso? ou melhor um isActive)
          if (!(value instanceof Date) || !(this.startTime instanceof Date)) return false;
          return value.getTime() > this.startTime.getTime();
        },
        message: 'endTime must be greater than startTime',
      },
    },
    description: {
      type: String,
      default: '',
    },
    tags: [
      {
        type: String,
      },
    ],
    cardId: {
      type: Schema.Types.ObjectId,
      ref: 'Card',
      required: false,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('TimeEntry', TimeEntrySchema);