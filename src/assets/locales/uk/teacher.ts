export default {
  'award.cancel.confirm.keep': 'Залишити',
  'award.cancel.confirm.trigger': `
    .input {$amount :number}
    .match $amount
    one {{Скасувати транзакцію на {$amount} робокоїн}}
    few {{Скасувати транзакцію на {$amount} робокоїни}}
    many {{Скасувати транзакцію на {$amount} робокоїнів}}
    * {{Скасувати транзакцію на {$amount} робокоїна}}`,
  'award.cancel.error': 'Не вдалося скасувати транзакцію. Спробуйте ще раз.',
  'award.cancel.locked': 'Транзакцію більше не можна скасувати',
  'award.deduct.confirm.action': 'Списати робокоїни',
  'award.deduct.confirm.description': 'Баланс учня {$student} буде зменшено. Причина: {$reason}.',
  'award.error': 'Не вдалося підтвердити зміну балансу. Перевірте баланс перед наступною дією.',
  'award.history.all': 'Уся',
  'award.history.empty': 'Історія нагород порожня',
  'award.history.time.hour-minutes': `
    .input {$minutes :number}
    .match $minutes
    one {{Годину {$minutes} хвилину тому}}
    few {{Годину {$minutes} хвилини тому}}
    * {{Годину {$minutes} хвилин тому}}`,
  'award.history.time.now': 'Щойно',
  'award.history.time.today': 'Сьогодні',
  'award.history.time.yesterday': 'Вчора',
  'award.history.title': 'Історія нагород',
  'award.punish': 'Покарати',
  'award.reason.label': 'Оберіть причину',
  'award.reward': 'Нагородити',
  'group.back': 'Назад до вибору груп',
  'group.current': 'Поточна',
  'group.current.multiple': 'Зараз',
  'group.filter.all': 'Всі ({$count :number})',
  'group.practice.award': 'Нарахувати всім за практику',
  'group.practice.confirm.description':
    'Нагороду за практику отримають усі учні групи ({$count :number}), незалежно від пошуку.',
  'group.practice.confirm.title': 'Нарахувати всій групі?',
  'group.practice.error':
    'Не вдалося підтвердити нарахування. Перевір баланси групи перед повторною спробою.',
  'group.practice.success': 'Нагороду за практику нараховано. Учнів: {$count :number}.',
  'group.select.title': 'Обери групу',
  'group.rewards.detail':
    '{$reason}. Нарахувань за останні 110 хвилин: {$count :number}. Останнє о {$date :datetime timeStyle=short}.',
  'group.rewards.error': 'Нагороди недоступні',
  'group.rewards.guide.title': 'Як читати нагороди',
  'group.rewards.guide.description':
    'Значок — за що нагородили. Число — скільки разів. Колір — як давно нагородили востаннє.',
  'group.rewards.guide.example': 'Приклад картки учня',
  'group.rewards.guide.student': 'Марко',
  'group.rewards.guide.breakdown': 'У цьому прикладі',
  'group.rewards.guide.theory-example': 'За теорію нагородили 3 рази. Востаннє — щойно.',
  'group.rewards.guide.practice-example': 'За практику нагородили 1 раз, щонайменше 5 хвилин тому.',
  'group.rewards.guide.task-example': 'За додаткове завдання нагородили 1 раз, 3 хвилини тому.',
  'group.rewards.guide.colors': 'Коли нагородили востаннє',
  'group.rewards.guide.red': 'Червоний',
  'group.rewards.guide.red-time': 'Менше 1 хв тому',
  'group.rewards.guide.yellow': 'Жовтий',
  'group.rewards.guide.yellow-time': 'Від 1 до 2 хв тому',
  'group.rewards.guide.green': 'Зелений',
  'group.rewards.guide.green-time': 'Від 2 до 5 хв тому',
  'group.rewards.guide.blue': 'Синій',
  'group.rewards.guide.blue-time': '5 хв тому або раніше',
  'group.rewards.guide.counts':
    'Числа біля значків — кількість нагород, а не робокоїни. Скасовані нарахування та списання не враховуються.',
  'group.rewards.guide.close': 'Зрозуміло',
  'sort.balance-asc': 'Баланс: за зростанням',
  'sort.balance-desc': 'Баланс: за спаданням',
  'sort.name-asc': "Ім'я: від А до Я",
  'sort.name-desc': "Ім'я: від Я до А",
  'sort.students': 'Сортування учнів',
  'sort.title': 'Сортування',
  'student.edit.avatar.change': 'Змінити аватар',
  'student.edit.avatar.error': 'Не вдалося зберегти аватар. Спробуйте ще раз.',
  'student.edit.groups.add-action': 'Додати в групу',
  'student.edit.groups.add-confirm-action': 'Додати',
  'student.edit.groups.add-confirm-title': 'Додати учня в групу?',
  'student.edit.groups.add-picker-title': 'Додати в групу',
  'student.edit.groups.confirm.add-description': 'Учня {$student} буде додано в групу «{$group}».',
  'student.edit.groups.confirm.transfer-description':
    'Учня {$student} буде переведено з групи «{$source}» у групу «{$target}».',
  'student.edit.groups.error': 'Не вдалося оновити групу учня. Спробуйте ще раз.',
  'student.edit.groups.partial-error': 'Учня додано в нову групу, але він залишився в попередній.',
  'student.edit.groups.remove-action': 'Прибрати',
  'student.edit.groups.remove-confirm-action': 'Прибрати',
  'student.edit.groups.remove-confirm-description':
    'Учень {$student} перестане бути в групі «{$group}».',
  'student.edit.groups.remove-confirm-title': 'Прибрати учня з групи?',
  'student.edit.groups.source-empty': 'Учень поки не входить до жодної групи.',
  'student.edit.groups.success': 'Групи учня оновлено.',
  'student.edit.groups.target-empty': 'Немає доступних груп для додавання.',
  'student.edit.groups.transfer-action': 'Перевести',
  'student.edit.groups.transfer-confirm-title': 'Перевести учня в іншу групу?',
  'student.edit.groups.transfer-picker-title': 'Перевести в групу',
  'student.edit.nickname.disabled-hint': 'Змініть нікнейм, щоб зберегти',
  'student.edit.nickname.error': 'Не вдалося зберегти нікнейм. Спробуйте ще раз.',
  'student.empty': 'Учнів за вашим запитом не знайдено',
  'student.group-empty': 'У цій групі ще немає учнів',
  'student.password.regenerate': 'Згенерувати новий пароль',
  'student.password.regenerate.confirm.action': 'Згенерувати',
  'student.password.regenerate.confirm.description':
    'Пароль учня {$student} буде замінено новим. Попередній пароль перестане діяти.',
  'student.password.regenerate.confirm.title': 'Згенерувати новий пароль?',
  'student.password.regenerate.error': 'Не вдалося згенерувати новий пароль. Спробуйте ще раз.',
  'student.password.unavailable': 'Не вдалося завантажити пароль.',
}
