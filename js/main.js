// Project filter
{
  const buttons = document.querySelectorAll('.filter button');
  const items = document.querySelectorAll('#list li');
  buttons.forEach((button) => button.addEventListener('click', () => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    items.forEach((item) => {
      item.hidden = button.dataset.f !== 'All' && item.dataset.c !== button.dataset.f;
    });
  }));
}
