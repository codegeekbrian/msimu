export const moveUp = (list, id) => {
  const i = list.indexOf(id);
  return i > 0 ? list.toSpliced(i - 1, 2, id, list[i - 1]) : list;
};
