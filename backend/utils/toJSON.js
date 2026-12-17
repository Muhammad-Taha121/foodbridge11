/** Shared toJSON options: expose `id` (a string) instead of `_id`/`__v`. */
export function jsonOptions() {
  return {
    virtuals: true,
    transform(doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  };
}
