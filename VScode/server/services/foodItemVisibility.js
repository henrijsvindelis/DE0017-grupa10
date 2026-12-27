function visibleFoodItemFilter(userId) {
  return {
    $or: [
      { verified: { $ne: false } },
      { createdBy: userId }
    ]
  };
}

module.exports = { visibleFoodItemFilter };
