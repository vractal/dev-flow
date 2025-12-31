import { d as defineEventHandler, b as getQuery, c as createError, u as useRuntimeConfig, e as setResponseHeader } from '../../../nitro/nitro.mjs';
import { R as Report } from '../../../_/Report.mjs';
import slugify from 'slugify';
import 'jsonwebtoken';
import 'crypto';
import 'mongoose';
import 'fs/promises';
import 'path';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import '@primevue/core/base/style';
import '@primevue/core/basecomponent/style';
import '@primeuix/styles/autocomplete';
import '@primeuix/utils/object';
import '@primeuix/styles/cascadeselect';
import '@primeuix/styles/checkbox';
import '@primeuix/styles/checkboxgroup';
import '@primeuix/styles/colorpicker';
import '@primeuix/styles/datepicker';
import '@primeuix/styles/floatlabel';
import '@primeuix/styles/iconfield';
import '@primeuix/styles/iftalabel';
import '@primeuix/styles/inputchips';
import '@primeuix/styles/inputgroup';
import '@primeuix/styles/inputnumber';
import '@primeuix/styles/inputotp';
import '@primeuix/styles/inputtext';
import '@primeuix/styles/knob';
import '@primeuix/styles/listbox';
import '@primeuix/styles/multiselect';
import '@primeuix/styles/password';
import '@primeuix/styles/radiobutton';
import '@primeuix/styles/radiobuttongroup';
import '@primeuix/styles/rating';
import '@primeuix/styles/select';
import '@primeuix/styles/selectbutton';
import '@primeuix/styles/slider';
import '@primeuix/styles/textarea';
import '@primeuix/styles/togglebutton';
import '@primeuix/styles/toggleswitch';
import '@primeuix/styles/treeselect';
import '@primeuix/styles/button';
import '@primeuix/styles/buttongroup';
import '@primeuix/styles/speeddial';
import '@primeuix/styles/splitbutton';
import '@primeuix/styles/datatable';
import '@primeuix/styles/dataview';
import '@primeuix/styles/orderlist';
import '@primeuix/styles/organizationchart';
import '@primeuix/styles/paginator';
import '@primeuix/styles/picklist';
import '@primeuix/styles/tree';
import '@primeuix/styles/treetable';
import '@primeuix/styles/timeline';
import '@primeuix/styles/virtualscroller';
import '@primeuix/styles/accordion';
import '@primeuix/styles/card';
import '@primeuix/styles/divider';
import '@primeuix/styles/fieldset';
import '@primeuix/styles/panel';
import '@primeuix/styles/scrollpanel';
import '@primeuix/styles/splitter';
import '@primeuix/styles/stepper';
import '@primeuix/styles/tabview';
import '@primeuix/styles/tabs';
import '@primeuix/styles/toolbar';
import '@primeuix/styles/confirmdialog';
import '@primeuix/styles/confirmpopup';
import '@primeuix/styles/dialog';
import '@primeuix/styles/drawer';
import '@primeuix/styles/popover';
import '@primeuix/styles/fileupload';
import '@primeuix/styles/breadcrumb';
import '@primeuix/styles/contextmenu';
import '@primeuix/styles/dock';
import '@primeuix/styles/menu';
import '@primeuix/styles/menubar';
import '@primeuix/styles/megamenu';
import '@primeuix/styles/panelmenu';
import '@primeuix/styles/steps';
import '@primeuix/styles/tabmenu';
import '@primeuix/styles/tieredmenu';
import '@primeuix/styles/message';
import '@primeuix/styles/inlinemessage';
import '@primeuix/styles/toast';
import '@primeuix/styles/carousel';
import '@primeuix/styles/galleria';
import '@primeuix/styles/image';
import '@primeuix/styles/imagecompare';
import '@primeuix/styles/avatar';
import '@primeuix/styles/badge';
import '@primeuix/styles/blockui';
import '@primeuix/styles/chip';
import '@primeuix/styles/inplace';
import '@primeuix/styles/metergroup';
import '@primeuix/styles/overlaybadge';
import '@primeuix/styles/scrolltop';
import '@primeuix/styles/skeleton';
import '@primeuix/styles/progressbar';
import '@primeuix/styles/progressspinner';
import '@primeuix/styles/tag';
import '@primeuix/styles/terminal';
import '@primevue/forms/form/style';
import '@primevue/forms/formfield/style';
import '@primeuix/styles/tooltip';
import '@primeuix/styles/ripple';
import '@primeuix/styled';
import 'node:url';

const pdf_get = defineEventHandler(async (event) => {
  const query = getQuery(event);
  const reportId = query.report;
  if (!reportId) {
    throw createError({ statusCode: 400, message: "Report ID is required" });
  }
  try {
    const report = await Report.findById(reportId);
    if (!report) {
      throw createError({ statusCode: 404, message: "Report not found" });
    }
    const config = useRuntimeConfig();
    const logo = `${config.public.storageBucketUrl || ""}/uploads/images/logo-terrakrya.png`;
    const currentDate = /* @__PURE__ */ new Date();
    const day = currentDate.getDate().toString().padStart(2, "0");
    const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
    const year = currentDate.getFullYear();
    const slug = slugify(report.title, { lower: true });
    const html = `<!DOCTYPE html>
<html>
<head>
    <title>${slug}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Dosis&family=Quicksand:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body {font-family: 'Dosis', sans-serif;color: #514741; padding: 20px; max-width: 900px; margin: 0 auto;}
        h1, h2, h3 {font-weight: bold;}
        #title { text-align:center; width:100%; display:block; margin-bottom:50px }
        img{max-width:100%}
        #logo { width: 400px; margin: 0 auto; display:block}
        #logo-footer { width: 200px }
        hr { display:block; height:2px; background:#ccc; border:0; margin:30px 0}
        @media print {
          body { padding: 0; }
        }
    </style>
</head>
<body>
  <img src="${logo}" id="logo" onerror="this.style.display='none'">
  <h1 id="title">${report.title}</h1>
  ${report.html}
  <br />
  <p>Alto Paraiso de Goias - GO, ${day}/${month}/${year}</p>
  <img src="${logo}" id="logo-footer" onerror="this.style.display='none'">
</body></html>`;
    setResponseHeader(event, "Content-Type", "text/html; charset=utf-8");
    return html;
  } catch (error) {
    throw createError({ statusCode: 500, message: error.message });
  }
});

export { pdf_get as default };
//# sourceMappingURL=pdf.get.mjs.map
