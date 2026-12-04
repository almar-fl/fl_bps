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
                LotDescription: '',
                TypeOfinterment: '', // Corrected Casing
                Remarks: '',
                LayoutAssignedPersonnel: '',
                LayoutDateAssigned: '', // Using empty string for consistency
                ValidationAssignedPersonnel: '',
                ValidationDateAssigned: '', // Using empty string for consistency
                ActualDiggingDateStarted: '', // Using empty string for consistency
                ActualDiggingDateCompleted: '', // Using empty string for consistency
                IsShoringDeviceUsed: false,
                ExcessSoilPlacement: '',
                NumberOfBuggies: '',
                HasDiggingIssue: false,
                DetailsOfIssue: '',
                DateReported: '', // Using empty string for consistency
                Resolution: '',
                PersonResponsible: '',

                // Original Parameters (for context)
                OwnerFirstName: '',
                OwnerMiddleName: '',
                OwnerLastName: '',
                MobileNumber: '',
                EmailAddress: '',
                Address: '',
                RepresentativeFirstName: '',
                RepresentativeMiddleName: '',
                RepresentativeLastName: '',
                RepMobileNumber: '',
                RepEmailAddress: '',
                RepAddress: '',
                CoNo: '',
                PaNo: paNo,
                IntermentDate: '',
                IntermentAvailableTime: '',
                Mortuary: '',
                PlaceOfViewing: '',
                VenueMassService: '',
                VenueMassServiceTime: '',
                IsWithSetOfBones: false,
                NumberOfSetOfBones: '',
                IsFirstInterment: false,
                NameOfDecendent: '',
                TypeOfVault: '',
                TypeOfVaultRemarks: '',
                AuthorizedRelativeRelation: '',
                AuthorizedRelativeFirstName: '',
                AuthorizedRelativeMiddleName: '',
                AuthorizedRelativeLastName: '',
                FilePath: '',
                Signature: '',
            },
            ParamError: {
                // New Parameters Errors
                LotDescription: '',
                TypeOfinterment: '',
                Remarks: '',
                LayoutAssignedPersonnel: '',
                LayoutDateAssigned: '',
                ValidationAssignedPersonnel: '',
                ValidationDateAssigned: '',
                ActualDiggingDateStarted: '',
                ActualDiggingDateCompleted: '',
                IsShoringDeviceUsed: '',
                ExcessSoilPlacement: '',
                NumberOfBuggies: '',
                HasDiggingIssue: '',
                DetailsOfIssue: '',
                DateReported: '',
                Resolution: '',
                PersonResponsible: '',

                // Original Parameters Errors
                IntermentAppointmentId: '',
                OrId: '',
                OwnerFirstName: '',
                OwnerMiddleName: '',
                OwnerLastName: '',
                MobileNumber: '',
                EmailAddress: '',
                Address: '',
                RepresentativeFirstName: '',
                RepresentativeMiddleName: '',
                RepresentativeLastName: '',
                RepMobileNumber: '',
                RepEmailAddress: '',
                RepAddress: '',
                CoNo: '',
                PaNo: '',
                IntermentDate: '',
                IntermentAvailableTime: '',
                Mortuary: '',
                PlaceOfViewing: '',
                VenueMassService: '',
                VenueMassServiceTime: '',
                TypeOfInterment: '', // Kept for consistency with original template
                IsWithSetOfBones: '',
                NumberOfSetOfBones: '',
                IsFirstInterment: '',
                NameOfDecendent: '',
                TypeOfVault: '',
                TypeOfVaultRemarks: '',
                AuthorizedRelativeRelation: '',
                AuthorizedRelativeFirstName: '',
                AuthorizedRelativeMiddleName: '',
                AuthorizedRelativeLastName: '',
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
                            this.GetIntermentAppointmentDetails();
                            this.GetContractByPaNoProject();
                            this.GetIntermentType();
                            this.GetIntermentVaultType();
                            this.CheckIfFileExists("IntermentLocationPreparationsForms/" + response.data.ReferenceNo + " - Interment Location Preparations.pdf");
                            console.log(response.data);
                            this.IntermentAppointment = response.data;
                            this.ReferenceNumber = response.data.ReferenceNo;
                            this.Param.LotDescription = this.IntermentAppointment.LotDescription;

                            if (this.IntermentAppointment.FirstInterment) {
                                this.Param.TypeOfinterment = "First Interment";
                            }
                            else if (this.IntermentAppointment.SecondInterment) {
                                this.Param.TypeOfinterment = "Second Interment";
                            }
                            else if (this.IntermentAppointment.AboveGround) {
                                this.Param.TypeOfinterment = "Above Ground";
                            }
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
                            this.Param.OwnerFirstName = response.data.ProspectFirstName;
                            this.Param.OwnerMiddleName = response.data.ProspectMiddleName;
                            this.Param.OwnerLastName = response.data.ProspectSurname;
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
                axios.get('../../api/Administration/GetIntermentLocationPreparationsByIntermentAppointmentId?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.HasSavedForms = true;
                            this.ClearForms();

                            this.Param.LotDescription = response.data.LotDescription;
                            this.Param.TypeOfinterment = response.data.TypeOfinterment;
                            this.Param.Remarks = response.data.Remarks;
                            this.Param.ExcessSoilPlacement = response.data.ExcessSoilPlacement;
                            this.Param.NumberOfBuggies = response.data.NumberOfBuggies;
                            this.Param.IsShoringDeviceUsed = response.data.IsShoringDeviceUsed;
                            this.Param.LayoutAssignedPersonnel = response.data.LayoutAssignedPersonnel;
                            this.Param.ValidationAssignedPersonnel = response.data.ValidationAssignedPersonnel;
                            this.Param.HasDiggingIssue = response.data.HasDiggingIssue;
                            this.Param.DetailsOfIssue = response.data.DetailsOfIssue;
                            this.Param.Resolution = response.data.Resolution;
                            this.Param.PersonResponsible = response.data.PersonResponsible;
                            this.Param.LayoutDateAssigned = response.data.LayoutDateAssigned ? moment(response.data.LayoutDateAssigned).format('YYYY-MM-DD') : '';
                            this.Param.ValidationDateAssigned = response.data.ValidationDateAssigned ? moment(response.data.ValidationDateAssigned).format('YYYY-MM-DD') : '';
                            this.Param.ActualDiggingDateStarted = response.data.ActualDiggingDateStarted ? moment(response.data.ActualDiggingDateStarted).format('YYYY-MM-DD') : '';
                            this.Param.ActualDiggingDateCompleted = response.data.ActualDiggingDateCompleted ? moment(response.data.ActualDiggingDateCompleted).format('YYYY-MM-DD') : '';
                            this.Param.DateReported = response.data.DateReported ? moment(response.data.DateReported).format('YYYY-MM-DDTHH:mm') : '';
                            this.Param.FilePath = app.notNullOrUndefined(response.data.FilePath) ? response.data.FilePath : "";

                        }
                        else {
                            this.HasSavedForms = false;
                            this.GetIntermentAppointment();
                        }
                    });
            },
            GenerateForms: function () {
                this.ValidateForms();

                if (this.IsValidated) {
                    const signatureData = this.SignaturePad.toDataURL(); // Get signature as base64 data URL
                    this.Param.Signature = signatureData;

                    // The param object now directly uses this.Param
                    axios.post('../../api/Administration/GenerateIntermentOrderForm', this.Param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                appNotifier.Show('success', 'Interment Response', response.data.Messages);
                            } else {
                                appNotifier.Show('error', 'Interment Response', response.data.Messages);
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
                            appNotifier.Show('success', 'Interment Forms', ['File uploaded successfully.']);
                            //$('#SubmitReq').prop('disabled', false);
                        });
                        this.on("error", function (file, errorMessage) {
                            //appNotifier.Show('error', 'Interment Forms', errorMessage);
                        });
                        this.on("addedfile", function (file) {
                            if (this.files.length > 1) {
                                // Remove the newly added file
                                this.removeFile(file);
                                appNotifier.Show('error', 'Interment Forms', ['You can only upload one file.']);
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
                            appNotifier.Show('error', 'Interment Forms', ['File is too large. Maximum size is 10MB.']);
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
                    FormPath: "PreInterment",
                    FormType: "IntermentLocationPreparationsForms",
                    FormName: " - Interment Location Preparations Form",
                    Form: "INTERMENT_LOCATION_PREPARATIONS_FORM",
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
                                appNotifier.Show('error', 'Interment Forms', [response.data.Messages]);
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
                    // The param object for saving is now directly this.Param
                    axios.post('../../api/Administration/CreateLocationPreparations', this.Param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                Swal.fire({
                                    title: 'Success!',
                                    text: 'Interment Location Preparations has been successfully saved.',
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
                                appNotifier.Show('error', 'Interment', [response.data.Messages]);
                            }
                        });
                } else {
                    appNotifier.Show('error', '', ['One or more required item is empty. Please fill all the required items.']);
                }
            },
            ValidateForms: function () {
                let IsSuccess = true; // Start with the assumption that the form is valid

                // --- Validation for Provided Parameters ---

                // Check for LotDescription
                if (this.Param.LotDescription == "") {
                    this.ParamError.LotDescription = "Lot Description is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.LotDescription = "";
                }

                // Check for TypeOfinterment
                if (this.Param.TypeOfinterment == "") {
                    this.ParamError.TypeOfinterment = "Type of Interment is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.TypeOfinterment = "";
                }

                // Check for Remarks (optional, but treated as required here)
                if (this.Param.Remarks == "") {
                    this.ParamError.Remarks = "Remarks are required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.Remarks = "";
                }

                // Check for LayoutAssignedPersonnel
                if (this.Param.LayoutAssignedPersonnel == "") {
                    this.ParamError.LayoutAssignedPersonnel = "Layout Assigned Personnel is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.LayoutAssignedPersonnel = "";
                }

                // Check for LayoutDateAssigned
                if (this.Param.LayoutDateAssigned == "") {
                    this.ParamError.LayoutDateAssigned = "Layout Date Assigned is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.LayoutDateAssigned = "";
                }

                // Check for ValidationAssignedPersonnel
                if (this.Param.ValidationAssignedPersonnel == "") {
                    this.ParamError.ValidationAssignedPersonnel = "Validation Assigned Personnel is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.ValidationAssignedPersonnel = "";
                }

                // Check for ValidationDateAssigned
                if (this.Param.ValidationDateAssigned == "") {
                    this.ParamError.ValidationDateAssigned = "Validation Date Assigned is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.ValidationDateAssigned = "";
                }

                // Check for ActualDiggingDateStarted
                if (this.Param.ActualDiggingDateStarted == "") {
                    this.ParamError.ActualDiggingDateStarted = "Actual Digging Start Date is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.ActualDiggingDateStarted = "";
                }

                // Check for ActualDiggingDateCompleted
                if (this.Param.ActualDiggingDateCompleted == "") {
                    this.ParamError.ActualDiggingDateCompleted = "Actual Digging Completion Date is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.ActualDiggingDateCompleted = "";
                }

                // Check for ExcessSoilPlacement
                if (this.Param.ExcessSoilPlacement == "") {
                    this.ParamError.ExcessSoilPlacement = "Excess Soil Placement is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.ExcessSoilPlacement = "";
                }

                // Check for NumberOfBuggies
                if (this.Param.NumberOfBuggies == "") {
                    this.ParamError.NumberOfBuggies = "Number of Buggies is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.NumberOfBuggies = "";
                }

                // --- Conditional Validation for Digging Issues ---
                // These fields are only required if the "HasDiggingIssue" checkbox is ticked.
                if (this.Param.HasDiggingIssue) {
                    if (this.Param.DetailsOfIssue == "") {
                        this.ParamError.DetailsOfIssue = "Details of Issue are required when an issue is reported.";
                        IsSuccess = false;
                    } else {
                        this.ParamError.DetailsOfIssue = "";
                    }

                    if (this.Param.DateReported == "") {
                        this.ParamError.DateReported = "Date Reported is required when an issue is reported.";
                        IsSuccess = false;
                    } else {
                        this.ParamError.DateReported = "";
                    }

                    if (this.Param.Resolution == "") {
                        this.ParamError.Resolution = "Resolution is required when an issue is reported.";
                        IsSuccess = false;
                    } else {
                        this.ParamError.Resolution = "";
                    }

                    if (this.Param.PersonResponsible == "") {
                        this.ParamError.PersonResponsible = "Person Responsible is required when an issue is reported.";
                        IsSuccess = false;
                    } else {
                        this.ParamError.PersonResponsible = "";
                    }
                } else {
                    // If no issue, clear any potential error messages from these fields
                    this.ParamError.DetailsOfIssue = "";
                    this.ParamError.DateReported = "";
                    this.ParamError.Resolution = "";
                    this.ParamError.PersonResponsible = "";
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
                this.SignaturePad.clear();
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