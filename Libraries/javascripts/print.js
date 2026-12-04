function printSOA(selector) {
    kendo.drawing.drawDOM($(selector)).then(function (group) {
        kendo.drawing.pdf.saveAs(group, "StatementOfAccount.pdf");
    });
}

