$(function () {

    var formData = new FormData();
    var fileReader = new FileReader();
    var model = new Vue({
        el: '#marbleEngravingFormModel',
        data: {
            APIURL: pscAPI,
            baseURL: window.location.origin,
            AppointmentId: appointmentId,
            ProjectCode: projectCode,
            DeceasedList: [],
            MarbleEngravingForm: {
                IntermentAppointmentId: Number(appointmentId),
                PurchaseAgreementNumber: paNo,
                IOReference: '',
                ORNumber: '',
                IntermentDate: '',
                Amount: 0, // Keep non-string properties as they are
                Color: '',
                FontColor: '',
                Lettering: '',
                Size1: '',
                Size2: '',
                HasQR: false, // Reset boolean to default value
                Character: '',
                FarewellInscription: '',
                CustomFarewellInscription: '',
                SpecialRemarks: '',
                CustomSpecialRemarks: '',
                FilePath: '',
                Remarks: '',
                Signature: '',
            },
            MarbleEngravingFormError: {
                PurchaseAgreementNumber: paNo,
                IntermentAppointmentId: appointmentId,
                IOReference: '',
                ORNumber: '',
                IntermentDate: '',
                Amount: '',
                Color: '',
                FontColor: '',
                Lettering: '',
                Size1: '',
                Size2: '',
                HasQR: '',
                Character: '',
                FarewellInscription: '',
                CustomFarewellInscription: '',
                SpecialRemarks: '',
                CustomSpecialRemarks: '',
                FilePath: '',
                Remarks: '',
                Signature: '',
            },
            IsCustomFarewellInscription: false,
            IsCustomSpecialRemarks: false,
            IntermentAppointment: [],
            IntermentAppointmentDetails: [],
            SignatureCanvas: null,
            SignaturePad: null,
            IsValidated: false,
            PdfURL: '',
            HasSavedForms: false,
            IsFileExists: false,
            FileLink: false,
        },
        methods: {
            BackToWorkflow: function () {
                window.location.href = "/HeadOffice/Interment/Workflow?Id=" + this.AppointmentId + "&ProjectCode=" + this.ProjectCode + "&PurchaseAgreementNumber=" + this.MarbleEngravingForm.PurchaseAgreementNumber;
            },
            MarbleEngravingFormsGetByIntermentAppointmentId: function () {
                axios.get('../../api/Administration/MarbleEngravingFormsGetByIntermentAppointmentId?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.HasSavedForms = true;
                            this.ClearForms();
                            this.MarbleEngravingForm.ORNumber = response.data.ORNumber;
                            this.MarbleEngravingForm.Amount = response.data.Amount;
                            this.MarbleEngravingForm.Color = response.data.Color;
                            this.MarbleEngravingForm.FontColor = response.data.FontColor;
                            this.MarbleEngravingForm.Lettering = response.data.Lettering;
                            this.MarbleEngravingForm.Size1 = response.data.Size1;
                            this.MarbleEngravingForm.Size2 = response.data.Size2;
                            this.MarbleEngravingForm.HasQR = response.data.HasQR;
                            this.MarbleEngravingForm.Character = response.data.Character;
                            this.MarbleEngravingForm.FarewellInscription = response.data.FarewellInscription;
                            this.MarbleEngravingForm.CustomFarewellInscription = response.data.CustomFarewellInscription;
                            this.MarbleEngravingForm.SpecialRemarks = response.data.SpecialRemarks;
                            this.MarbleEngravingForm.CustomSpecialRemarks = response.data.CustomSpecialRemarks;
                            this.MarbleEngravingForm.FilePath = response.data.FilePath;
                            this.MarbleEngravingForm.Remarks = response.data.Remarks;
                        }
                    });
            },
            GetIntermentAppointment: function () {
                axios.get('../../api/Administration/GetIntermentAppointmentById?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.CheckIfFileExists("MarbleMakerEngravingForms/" + response.data.ReferenceNo + " - Marble Marker Engraving Form.pdf");
                            this.IntermentAppointment = response.data;

                            this.MarbleEngravingForm.IOReference = response.data.ReferenceNo;
                            this.MarbleEngravingForm.IntermentDate = moment(response.data.DateOfInterment).format('MM/DD/YYYY');
                            this.GetIntermentAppointmentDetails(appointmentId);
                        }
                    });
            },
            GetIntermentAppointmentDetails: function (id) {
                axios.get('../../api/Administration/GetIntermentAppointmentDetailsByAppointmentId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var self = this;
                            this.IntermentAppointmentDetails = response.data.intermentAppointmentDetails;

                            var deceasedList = []
                            $.each(this.IntermentAppointmentDetails, function (i, v) {
                                //Set default parameters to deceased
                                deceasedList.push({
                                    FirstName: v.DeceasedFirstName,
                                    MiddleName: v.DeceasedMiddleName,
                                    LastName: v.DeceasedLastName,
                                    DateOfBirth: moment(v.DateOfBirth).format('MM/DD/YYYY'),
                                    DateOfDeath: moment(v.DateOfDeath).format('MM/DD/YYYY'),
                                    BodyType: v.IntermentBodyType,
                                });
                            });

                            this.DeceasedList = deceasedList;

                            setTimeout(() => {
                                this.SetDate();
                            }, 1000);
                        }
                    });
            },
            ConvertDate: function (selectedDate) {
                // Original date string
                const dateString = selectedDate;

                // Create a Date object
                const date = new Date(dateString);

                // Extract the month, day, and year
                const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
                const day = String(date.getDate()).padStart(2, '0');
                const year = String(date.getFullYear()).slice(-2); // Get the last two digits of the year

                // Format the date as mm/dd/yy
                const formattedDate = `${month}/${day}/${year}`;
                return formattedDate;
            },
            SetDate: function () {
                // Get current date
                const currentDate = new Date();
                const minDate = new Date(currentDate.getFullYear() - 100, currentDate.getMonth(), currentDate.getDate());
                const maxDate = new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), currentDate.getDate());

                $('.date').datepicker({
                    minDate: minDate,
                    maxDate: maxDate,
                    defaultDate: new Date(),
                    changeMonth: true,
                    changeYear: true,
                    yearRange: "c-100:c+1",
                    dateFormat: "mm/dd/yy",
                });
            },
            ValidateForm: function () {

                //Validation for Deceased
                var IsSuccess = true;
                var allFill = true;

                if (this.DeceasedList == 0) {
                    appNotifier.Show('error', 'Deceased', ['No deceased added on the list.']);
                }
                else {
                    $.each(this.DeceasedList, function (i, v) {
                        if (!app.stringNotNullorEmpty(v.FirstName)) {
                            allFill = false;
                        }
                        if (!app.stringNotNullorEmpty(v.MiddleName)) {
                            allFill = false;
                        }
                        if (!app.stringNotNullorEmpty(v.LastName)) {
                            allFill = false;
                        }
                        if (!app.stringNotNullorEmpty(v.DateOfBirth)) {
                            allFill = false;
                        }
                        if (!app.stringNotNullorEmpty(v.DateOfDeath)) {
                            allFill = false;
                        }
                        if (!app.stringNotNullorEmpty(v.BodyType)) {
                            allFill = false;
                        }
                    });

                    if (allFill == false) {
                        IsSuccess = false;
                        appNotifier.Show('error', 'Deceased', ['Please fill the empty parameter on the deceased list.']);
                    }
                }

                if (this.MarbleEngravingForm.IOReference == "") {
                    this.MarbleEngravingFormError.IOReference = "IO Reference is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.IOReference = "";;
                }

                if (this.MarbleEngravingForm.ORNumber == "") {
                    this.MarbleEngravingFormError.ORNumber = "OR Number is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.ORNumber = "";;
                }

                if (this.MarbleEngravingForm.IntermentDate == "") {
                    this.MarbleEngravingFormError.IntermentDate = "Interment Date is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.IntermentDate = "";;
                }

                if (this.MarbleEngravingForm.ValidatedBy == "") {
                    this.MarbleEngravingFormError.ValidatedBy = "Validated By is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.ValidatedBy = "";;
                }

                if (this.MarbleEngravingForm.Amount == "") {
                    this.MarbleEngravingFormError.Amount = "Amount is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.Amount = "";;
                }

                if (this.MarbleEngravingForm.Color == "") {
                    this.MarbleEngravingFormError.Color = "Color is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.Color = "";;
                }

                if (this.MarbleEngravingForm.FontColor == "") {
                    this.MarbleEngravingFormError.FontColor = "Font Color is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.FontColor = "";;
                }

                if (this.MarbleEngravingForm.Lettering == "") {
                    this.MarbleEngravingFormError.Lettering = "Lettering is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.Lettering = "";;
                }

                if (this.MarbleEngravingForm.Size1 == "") {
                    this.MarbleEngravingFormError.Size1 = "Size 1 is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.Size1 = "";
                }

                if (this.MarbleEngravingForm.Size2 == "") {
                    this.MarbleEngravingFormError.Size2 = "Size 2 is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.Size2 = "";
                }

                if (this.MarbleEngravingForm.Character == "") {
                    this.MarbleEngravingFormError.Character = "Character is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.Character = "";
                }

                if (this.MarbleEngravingForm.FarewellInscription == "") {
                    this.MarbleEngravingFormError.FarewellInscription = "Farewell Inscription is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.FarewellInscription = "";
                }
                if (this.MarbleEngravingForm.FarewellInscription == "CUSTOM_INSCRIPTION") {
                    if (this.MarbleEngravingForm.CustomFarewellInscription == "") {
                        this.MarbleEngravingFormError.CustomFarewellInscription = "Custom Farewell Inscription is required.";
                        IsSuccess = false;
                    }
                    else {
                        this.MarbleEngravingFormError.CustomFarewellInscription = "";
                    }
                }

                if (this.MarbleEngravingForm.SpecialRemarks == "") {
                    this.MarbleEngravingFormError.SpecialRemarks = "Special Remarks is required.";
                    IsSuccess = false;
                }
                else {
                    this.MarbleEngravingFormError.SpecialRemarks = "";
                }
                if (this.MarbleEngravingForm.SpecialRemarks == "CUSTOM_REMARKS") {

                    if (this.MarbleEngravingForm.CustomSpecialRemarks == "") {
                        this.MarbleEngravingFormError.CustomSpecialRemarks = "Custom Special Remarks is required.";
                        IsSuccess = false;
                    }
                    else {
                        this.MarbleEngravingFormError.CustomSpecialRemarks = "";
                    }
                }

                //if (this.SignaturePad.isEmpty()) {
                //    this.MarbleEngravingFormError.Signature = "Client's signature is required.";
                //    IsSuccess = false;
                //}
                //else {
                //    this.MarbleEngravingFormError.Signature = "";
                //}

                this.IsValidated = IsSuccess;
            },
            GenerateMarbleEngravingForm: function () {
                this.ValidateForm();

                if (this.IsValidated) {
                    const signatureData = this.SignaturePad.toDataURL(); // Get signature as base64 data URL
                    this.MarbleEngravingForm.Signature = signatureData;

                    var param = {
                        IntermentAppointmentId: this.MarbleEngravingForm.IntermentAppointmentId,
                        PurchaseAgreementNumber: this.MarbleEngravingForm.PurchaseAgreementNumber,
                        IOReference: this.MarbleEngravingForm.IOReference,
                        ORNumber: this.MarbleEngravingForm.ORNumber,
                        IntermentDate: this.MarbleEngravingForm.IntermentDate,
                        Amount: this.MarbleEngravingForm.Amount,
                        Color: this.MarbleEngravingForm.Color,
                        FontColor: this.MarbleEngravingForm.FontColor,
                        Lettering: this.MarbleEngravingForm.Lettering,
                        Size1: this.MarbleEngravingForm.Size1,
                        Size2: this.MarbleEngravingForm.Size2,
                        HasQR: this.MarbleEngravingForm.HasQR,
                        Character: this.MarbleEngravingForm.Character,
                        FarewellInscription: this.MarbleEngravingForm.FarewellInscription,
                        CustomFarewellInscription: this.MarbleEngravingForm.CustomFarewellInscription,
                        SpecialRemarks: this.MarbleEngravingForm.SpecialRemarks,
                        CustomSpecialRemarks: this.MarbleEngravingForm.CustomSpecialRemarks,
                        FilePath: this.MarbleEngravingForm.FilePath,
                        Remarks: this.MarbleEngravingForm.Remarks,
                        Signature: this.MarbleEngravingForm.Signature,
                    };
                    axios.post('../../api/Administration/GenerateMarbleEngravingForm', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                appNotifier.Show('success', 'Interment Response', response.data.Messages);
                            }
                            else {
                                appNotifier.Show('error', 'Interment Response', response.data.Messages);
                            }
                        });
                }
                else {
                    appNotifier.Show('error', '', ['One or more required item is empty. Please fill all the required items.']);
                }
            },
            Save: function () {
                this.ValidateForm();

                if (this.HasSavedForms) {
                    this.GenerateMarbleEngravingForm();
                }

                if (this.IsValidated) {

                    var param = {
                        IntermentAppointmentId: this.MarbleEngravingForm.IntermentAppointmentId,
                        PurchaseAgreementNumber: this.MarbleEngravingForm.PurchaseAgreementNumber,
                        IOReference: this.MarbleEngravingForm.IOReference,
                        ORNumber: this.MarbleEngravingForm.ORNumber,
                        IntermentDate: this.MarbleEngravingForm.IntermentDate,
                        Amount: this.MarbleEngravingForm.Amount,
                        Color: this.MarbleEngravingForm.Color,
                        FontColor: this.MarbleEngravingForm.FontColor,
                        Lettering: this.MarbleEngravingForm.Lettering,
                        Size1: this.MarbleEngravingForm.Size1,
                        Size2: this.MarbleEngravingForm.Size2,
                        HasQR: this.MarbleEngravingForm.HasQR,
                        Character: this.MarbleEngravingForm.Character,
                        FarewellInscription: this.MarbleEngravingForm.FarewellInscription,
                        CustomFarewellInscription: this.MarbleEngravingForm.CustomFarewellInscription,
                        SpecialRemarks: this.MarbleEngravingForm.SpecialRemarks,
                        CustomSpecialRemarks: this.MarbleEngravingForm.CustomSpecialRemarks,
                        FilePath: this.MarbleEngravingForm.FilePath,
                        Remarks: this.MarbleEngravingForm.Remarks,
                    };

                    axios.post('../../api/Administration/CreateMarbleEngravingForm', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                Swal.fire({
                                    title: 'Success!',
                                    text: 'Marble Maker Engraving Form has been successfully saved.',
                                    icon: 'success',
                                    confirmButtonText: 'DONE',
                                    allowOutsideClick: false, // Disable clicking outside to close
                                    backdrop: true // Show backdrop
                                }).then((result) => {
                                    if (result.isConfirmed) {
                                        this.GetIntermentAppointment();
                                        this.MarbleEngravingFormsGetByIntermentAppointmentId();
                                        this.HasSavedForms = true;
                                    }
                                });
                            }
                            else {
                                appNotifier.Show('error', 'Customer Feedback', [response.data.Messages]);
                            }
                        });
                }
                else {
                    appNotifier.Show('error', '', ['One or more required item is empty. Please fill all the required items.']);
                }
            },
            ViewMarbleEngravingForms: function () {
                this.PdfURL = this.baseURL + "/FileStash/IntermentPDF/Marble-Engraving-Form.pdf";

                // Load the PDF
                pdfjsLib.getDocument(this.PdfURL).promise.then(function (pdfDoc_) {
                    pdfDoc = pdfDoc_;
                    renderPage(pageNum); // Render the first page
                });
            },
            ViewGeneratedMarbleEngravingForms: function () {
                this.PdfURL = this.baseURL + "/FileStash/IntermentPDFGenerated/MarbleMakerEngravingForms/" + this.MarbleEngravingForm.IOReference + " - Marble Marker Engraving Form.pdf";
                // Load the PDF
                pdfjsLib.getDocument(this.PdfURL).promise.then(function (pdfDoc_) {
                    pdfDoc = pdfDoc_;
                    renderPage(pageNum); // Render the first page
                });
            },
            ZoomIn: function () {
                zoomLevel += 0.1; // Increase the zoom level by 0.1
                renderPage(pageNum); // Re-render the page with the updated zoom level
            },
            ZoomOut: function () {
                zoomLevel = Math.max(0.1, zoomLevel - 0.1); // Decrease the zoom level by 0.1, but prevent it from going below 0.1
                renderPage(pageNum); // Re-render the page with the updated zoom level
            },
            DownloadMarbleEngravingForms: function () {
                this.DownloadFile("Marble-Engraving-Form.pdf", "", true);
            },
            DownloadGeneratedMarbleEngravingForms: function () {
                this.DownloadFile(this.MarbleEngravingForm.IOReference + " - Marble Marker Engraving Form.pdf", "MarbleMakerEngravingForms", false);
            },
            async DownloadFile(fileName, fileType, isDefault, ) {
                var fileUrl = "";
                if (isDefault) {
                    fileUrl = this.baseURL + "/FileStash/IntermentPDF/" + fileName;
                }
                else {
                    fileUrl = this.baseURL + "/FileStash/IntermentPDFGenerated/" + fileType + "/" + fileName;
                }

                try {
                    // Check if the file exists
                    const response = await fetch(fileUrl, { method: 'HEAD' });
                    if (response.ok) {
                        // File exists, create a download link
                        const link = document.createElement('a');
                        link.href = fileUrl;
                        link.setAttribute('download', fileName);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    } else {
                        console.error('File does not exist.');
                    }
                } catch (error) {
                    console.error('Error checking file existence:', error);
                }
            },
            ClearForms: function () {
                this.MarbleEngravingForm.ORNumber = "";
                this.MarbleEngravingForm.Amount = "";
                this.MarbleEngravingForm.Color = "";
                this.MarbleEngravingForm.FontColor = "";
                this.MarbleEngravingForm.Lettering = "";
                this.MarbleEngravingForm.Size1 = "";
                this.MarbleEngravingForm.Size2 = "";
                this.MarbleEngravingForm.HasQR = "";
                this.MarbleEngravingForm.Character = "";
                this.MarbleEngravingForm.FarewellInscription = "";
                this.MarbleEngravingForm.CustomFarewellInscription = "";
                this.MarbleEngravingForm.SpecialRemarks = "";
                this.MarbleEngravingForm.CustomSpecialRemarks = "";
                this.MarbleEngravingForm.FilePath = "";
                this.MarbleEngravingForm.Remarks = "";

                this.MarbleEngravingFormError.ORNumber = "";
                this.MarbleEngravingFormError.Amount = "";
                this.MarbleEngravingFormError.Color = "";
                this.MarbleEngravingFormError.FontColor = "";
                this.MarbleEngravingFormError.Lettering = "";
                this.MarbleEngravingFormError.Size1 = "";
                this.MarbleEngravingFormError.Size2 = "";
                this.MarbleEngravingFormError.HasQR = "";
                this.MarbleEngravingFormError.Character = "";
                this.MarbleEngravingFormError.FarewellInscription = "";
                this.MarbleEngravingFormError.CustomFarewellInscription = "";
                this.MarbleEngravingFormError.SpecialRemarks = "";
                this.MarbleEngravingFormError.CustomSpecialRemarks = "";
                this.MarbleEngravingFormError.FilePath = "";
                this.MarbleEngravingFormError.Remarks = "";
            },
            ClearSignature: function () {
                this.SignaturePad.clear();
            },
            CheckIfFileExists: function (refNo) {
                axios.get('../../api/Administration/CheckIntermentFileIfExisting?FileName=' + refNo)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.IsFileExists = response.data.IsExisting;
                            this.FileLink = response.data.FilePath;
                        }
                    });
            },
        },
        mounted: function () {
            this.MarbleEngravingFormsGetByIntermentAppointmentId();
            this.GetIntermentAppointment();

            this.signatureCanvas = document.getElementById('signatureCanvas');
            this.SignaturePad = new SignaturePad(this.signatureCanvas, {
                minWidth: 0.5, // Minimum width of the stroke
                maxWidth: 2.5, // Maximum width of the stroke
                throttle: 16,  // Minimum time (in milliseconds) between sampled points
                velocityFilterWeight: 0.7, // Weight of low-pass filter to calculate velocity
                penColor: 'rgb(0, 0, 0)'
            });
        }
    });

    //Javascript Outside Vue

    // Set the initial zoom level and dragging state
    let zoomLevel = 1.5;
    let pdfDoc = null;
    let pageNum = 1;
    let isDragging = false;
    let startX = 0, startY = 0;
    let offsetX = 0, offsetY = 0;
    const canvas = document.getElementById('pdfCanvas');
    const context = canvas.getContext('2d');

    // Render the PDF page with the current zoom level
    function renderPage(pageNum) {
        pdfDoc.getPage(pageNum).then(function (page) {
            const viewport = page.getViewport({ scale: zoomLevel });
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            page.render(renderContext);
        });
    }

    // Mouse event listeners for dragging
    canvas.addEventListener('mousedown', function (e) {
        isDragging = true;
        startX = e.clientX - offsetX;
        startY = e.clientY - offsetY;
        canvas.classList.add('grabbing'); // Change cursor to grabbing
    });

    window.addEventListener('mousemove', function (e) {
        if (isDragging) {
            offsetX = e.clientX - startX;
            offsetY = e.clientY - startY;
            canvas.style.transform = `translate(${offsetX}px, ${offsetY}px)`; // Move the canvas
        }
    });

    window.addEventListener('mouseup', function () {
        isDragging = false;
        canvas.classList.remove('grabbing'); // Reset cursor
    });
    $('#IntermentDate').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.MarbleEngravingForm.IntermentDate = $('#IntermentDate').val();
        }
    })
})

