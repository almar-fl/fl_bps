$(function () {

    var formData = new FormData();
    var fileReader = new FileReader();
    var model = new Vue({
        el: '#paramModel', // Note: The root element `el` is now `#orderFormModel` to reflect the change
        data: {
            APIURL: pscAPI,
            baseURL: window.location.origin,
            AppointmentId: appointmentId,
            ReferenceNumber: '',
            ProjectCode: projectCode,
            PurchaseAgreementNumber: paNo,
            IntermentAppointment: [],
            IntermentAppointmentDetails: [],
            Param: {
                IntermentAppointmentId: appointmentId,
                OrId: 0,
                // New Parameters
                AvailableOnDayOfInterment: false,
                CheckedByClient: false,
                Reason: '',
                Errors: '',
                DateReplacement: '',
                FilePath: '',
                Signature: '',
            },
            ParamError: {
                // New Parameters Errors
                AvailableOnDayOfInterment: '',
                CheckedByClient: '',
                Reason: '',
                Errors: '',
                DateReplacement: '',
                Signature: '',
            },
            IntermentType: [],
            IntermentVaultType: [],
            SignatureCanvas: null,
            SignaturePad: null,
            IsValidated: false,
            HasSavedForms: false,
            IsFileExists: false,
            FileLink: false,
        },
        methods: {
            BackToWorkflow: function () {
                window.location.href = "/HeadOffice/Interment/Workflow?Id=" + appointmentId + "&ProjectCode=" + projectCode + "&PurchaseAgreementNumber=" + paNo;
            },
            GetIntermentAppointment: function () {
                axios.get('../../api/Administration/GetIntermentAppointmentById?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.CheckIfFileExists("MarbleMakerForms/" + response.data.ReferenceNo + " - Marble Maker.pdf");
                            console.log(response.data);
                            this.IntermentAppointment = response.data;
                            this.ReferenceNumber = response.data.ReferenceNo;
                        }
                    });
            },
            GetIntermentAppointmentDetails: function () {
                axios.get('../../api/Administration/GetIntermentAppointmentDetailsByAppointmentId?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.IntermentAppointmentDetails = response.data.intermentAppointmentDetails;
                        }
                    });
            },
            GetContractByPaNoProject: function (id) {
                var GetContractURL = "api/Reference/GetContractByPaNoProject?paNumber=" + paNo + "&projectCode=" + projectCode;
                axios.get(this.APIURL + GetContractURL)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            // Removed old parameter assignments here
                        }
                    });
            },
            GetIntermentType: function (id) {
                axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=INTERMENT_TYPE')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.IntermentType = response.data;
                        }
                    });
            },
            GetIntermentVaultType: function (id) {
                axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=INTERMENT_VAULT_TYPE')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.IntermentVaultType = response.data;
                        }
                    });
            },
            GetByIntermentAppointmentId: function () {
                axios.get('../../api/Administration/GetMarbleMakerByIntermentAppointmentId?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.HasSavedForms = true;
                            this.ClearForms();

                            this.Param.AvailableOnDayOfInterment = response.data.AvailableOnDayOfInterment;
                            this.Param.CheckedByClient = response.data.CheckedByClient;
                            this.Param.Reason = response.data.Reason;
                            this.Param.Errors = response.data.Errors;
                            this.Param.DateReplacement = response.data.DateReplacement ? moment(response.data.DateReplacement).format('YYYY-MM-DD') : '';
                            this.Param.FilePath = app.notNullOrUndefined(response.data.FilePath) ? response.data.FilePath : "";
                        } else {
                            this.HasSavedForms = false;
                            this.GetIntermentAppointment();
                        }
                    });
            },
            GenerateForms: function () {
                this.ValidateForms();

                if (this.IsValidated) {
                    // The param object now directly uses this.Param
                    axios.post('../../api/Administration/GenerateMarbleMakerForm', this.Param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                appNotifier.Show('success', 'Marble Maker Form', response.data.Messages);
                            } else {
                                appNotifier.Show('error', 'Marble Maker Form', response.data.Messages);
                            }
                        });
                } else {
                    appNotifier.Show('error', '', ['One or more required item is empty. Please fill all the required items.']);
                }
            },
            SetDropzone: function () {
                Dropzone.autoDiscover = false;

                const myDropzoneElement = document.getElementById("my-dropzone");

                // If Dropzone is already initialized, destroy it
                if (Dropzone.instances.length > 0) {
                    Dropzone.instances.forEach((dz) => {
                        if (dz.element === myDropzoneElement) {
                            dz.destroy();
                        }
                    });
                }

                // Configure Dropzone
                Dropzone.options.myDropzone = {
                    paramName: "file", // The name that will be used to transfer the file
                    maxFiles: 1,
                    maxFilesize: 10, // MB
                    addRemoveLinks: true,
                    acceptedFiles: ".jpeg,.jpg,.png,.gif,.pdf", // Accepted file types
                    init: function () {
                        this.on("success", function (file, response) {
                            appNotifier.Show('success', 'Marble Maker Forms', ['File uploaded successfully.']);
                            //$('#SubmitReq').prop('disabled', false);
                        });
                        this.on("error", function (file, errorMessage) {
                            //appNotifier.Show('error', 'Interment Forms', errorMessage);
                        });
                        this.on("addedfile", function (file) {
                            if (this.files.length > 1) {
                                // Remove the newly added file
                                this.removeFile(file);
                                appNotifier.Show('error', 'Marble Maker Forms', ['You can only upload one file.']);
                            }
                            else {
                                formData.delete('intermentFormsFile');
                                formData.append('intermentFormsFile', file);
                            }
                        });
                        this.on("removedfile", function (file) {
                            formData.delete('intermentFormsFile');
                            if (this.files.length == 1) {
                                //$('#SubmitReq').prop('disabled', false);
                            }
                            else {
                                //$('#SubmitReq').prop('disabled', true);
                            }
                        });
                        //this.on("complete", function (file) {
                        //    // Optionally remove the file preview after upload
                        //    this.removeFile(file);
                        //});
                    },
                    // Validate file upload
                    accept: function (file, done) {
                        if (file.size > 10 * 1024 * 1024) { // 10 MB limit
                            appNotifier.Show('error', 'Marble Maker Forms', ['File is too large. Maximum size is 10MB.']);
                        }
                        else {
                            this.IsFileUploaded = true;
                            done();
                        }
                    }
                };
            },
            UploadForms: function () {
                formData.delete('intermentForms');

                var param = {
                    IntermentAppointmentId: appointmentId,
                    ReferenceNo: this.ReferenceNumber,
                    FormPath: "ActualInterment",
                    FormType: "MarbleMakerForms",
                    FormName: " - Marble Maker Form",
                    Form: "INTERMENT_MARBLE_MAKER_FORM",
                };

                formData.append('intermentForms', JSON.stringify(param));

                axios.post('../../api/Administration/UploadForms', formData)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (response.data.IsSuccessful) {
                                formData.delete('intermentFormsFile');

                                //Remove Dropzone files
                                Dropzone.autoDiscover = false;

                                const myDropzoneElement = document.getElementById("my-dropzone");

                                // If Dropzone is already initialized, destroy it
                                if (Dropzone.instances.length > 0) {
                                    Dropzone.instances.forEach((dz) => {
                                        if (dz.element === myDropzoneElement) {
                                            dz.destroy();
                                        }
                                    });
                                }

                                const myDropzone = new Dropzone("#my-dropzone", { url: "/API/Administration/UploadForms", autoProcessQueue: false, });
                                myDropzone.removeAllFiles(true);

                                Swal.fire({
                                    title: 'Success!',
                                    text: 'File is successfully submitted.',
                                    icon: 'success',
                                    confirmButtonText: 'DONE',
                                    allowOutsideClick: false, // Disable clicking outside to close
                                    backdrop: true // Show backdrop
                                });

                                this.GetByIntermentAppointmentId();
                                this.GetIntermentAppointment();
                            }
                            else {
                                appNotifier.Show('error', 'Marble Maker Forms', [response.data.Messages]);
                            }
                        }
                    });
            },
            DownloadForms: function (filePath) {
                const link = document.createElement('a');
                link.href = filePath;  // The file path or URL where the file is hosted
                link.download = filePath.split('/').pop();  // Set the filename for download (optional)
                link.click();
            },
            Save: function () {
                this.ValidateForms();

                if (this.HasSavedForms) {
                    //this.GenerateForms();
                }

                if (this.IsValidated) {
                    axios.post('../../api/Administration/CreateMarbleMaker', this.Param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                Swal.fire({
                                    title: 'Success!',
                                    text: 'Marble Maker data has been successfully saved.',
                                    icon: 'success',
                                    confirmButtonText: 'DONE',
                                    allowOutsideClick: false,
                                    backdrop: true
                                }).then((result) => {
                                    if (result.isConfirmed) {
                                        this.GetByIntermentAppointmentId();
                                        this.GetIntermentAppointment();
                                        this.HasSavedForms = true;
                                    }
                                });
                            } else {
                                appNotifier.Show('error', 'Marble Maker', [response.data.Messages]);
                            }
                        });
                } else {
                    appNotifier.Show('error', '', ['One or more required item is empty. Please fill all the required items.']);
                }
            },
            ValidateForms: function () {
                let IsSuccess = true; // Start with the assumption that the form is valid

                // Clear all previous errors
                this.ClearForms();

                // Reason is required if CheckedByClient is FALSE
                if (this.Param.CheckedByClient === false && this.Param.Reason.trim() === "") {
                    this.ParamError.Reason = "Reason is required when not checked by client.";
                    IsSuccess = false;
                }

                // Errors is required if CheckedByClient is FALSE
                if (this.Param.CheckedByClient === false && this.Param.Errors.trim() === "") {
                    this.ParamError.Errors = "Errors are required when not checked by client.";
                    IsSuccess = false;
                }

                // DateReplacement is required if CheckedByClient is FALSE
                if (this.Param.CheckedByClient === false && this.Param.DateReplacement === "") {
                    this.ParamError.DateReplacement = "Date Replacement is required when not checked by client.";
                    IsSuccess = false;
                }

                // --- Final Result ---
                this.IsValidated = IsSuccess;
            },
            ClearForms: function () {
                // Utility function to clear errors, can be added if needed
                Object.keys(this.ParamError).forEach(key => {
                    this.ParamError[key] = '';
                });
            },
            ClearSignature: function () {
                //this.SignaturePad.clear();
            },
            CheckIfFileExists: function (path) {
                axios.get('../../api/Administration/CheckIntermentFileIfExisting?FileName=' + path)
                    .then(response => {
                        this.IsFileExists = response.data.IsExisting;
                        this.FileLink = response.data.FilePath;
                    });
            }
        },
        mounted: function () {
            this.GetByIntermentAppointmentId();
            this.GetIntermentAppointment();
            this.SetDropzone();
            $("#my-dropzone").dropzone();

            // Initialize Signature Pad
            //this.SignatureCanvas = document.getElementById('signatureCanvas');
            //this.SignaturePad = new SignaturePad(this.SignatureCanvas, {
            //    backgroundColor: 'rgb(255, 255, 255)' // set background color
            //});
        }
    });
});