export const formatPrice = (value: string) =>
  `${new Intl.NumberFormat('fa-IR').format(Number(value))} تومان`
