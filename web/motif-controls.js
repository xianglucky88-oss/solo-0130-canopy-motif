import { field } from './elements.js';

export function controls(form, input) {
  form.replaceChildren();
  field(form,'得分下限','threshold','number',input.settings.threshold,{min:.1,max:1,step:.01,required:true});
  field(form,'频差（Hz）','tolerance','number',input.motif.tolerance,{min:20,max:1600,step:1,required:true});
}

export function apply(input, form) {
  if (!form.reportValidity()) throw new Error('请检查筛查参数');
  const values = new FormData(form);
  return { ...input,
    settings: { ...input.settings, threshold:Number(values.get('threshold')) },
    motif: { ...input.motif, tolerance:Number(values.get('tolerance')) },
  };
}
