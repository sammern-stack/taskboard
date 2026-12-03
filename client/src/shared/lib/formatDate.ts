const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium'
})

export const formatDate = (isoDate: string): string => {
  return dateFormatter.format(new Date(isoDate))
}
