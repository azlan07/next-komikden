const FILTER_FIELDS = {
  SelectFilter: 'selectState', TextFilter: 'textState', CheckBoxFilter: 'checkBoxState',
  TriStateFilter: 'triState', SortFilter: 'sortState', GroupFilter: 'groupChange',
};
const PREFERENCE_FIELDS = {
  SwitchPreference: 'switchState', CheckBoxPreference: 'checkBoxState', ListPreference: 'listState',
  EditTextPreference: 'editTextState', MultiSelectListPreference: 'multiSelectState',
};

export const filterChange = (position, type, value) => ({ position, [FILTER_FIELDS[type]]: value });
export const preferenceChange = (position, type, value) => ({ position, [PREFERENCE_FIELDS[type]]: value });
