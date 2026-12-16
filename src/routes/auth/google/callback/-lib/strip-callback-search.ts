export const stripCallbackSearch = () => {
  window.history.replaceState(window.history.state, '', window.location.pathname)
}
