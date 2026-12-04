$(function () {

    var formData = new FormData();
    var fileReader = new FileReader();
    var model = new Vue({
        el: '#orderFormModel',
        data: {
            APIURL: pscAPI,
            baseURL: window.location.origin,
            AppointmentId: appointmentId,
            ProjectCode: projectCode,
            PurchaseAgreementNumber: paNo,
            IntermentAppointment: [],
            IntermentAppointmentDetails: [],
            OrderForm: {
                IntermentAppointmentId: appointmentId,
                OrId: 0,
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
                TypeOfInterment: '',
                IsWithSetOfBones: false,
                NumberOfSetOfBones: '',
                IsFirstInterment: false,
                NameOfDecendent: '',
                LotDescription: '',
                TypeOfVault: '',
                TypeOfVaultRemarks: '',
                AuthorizedRelativeRelation: '',
                AuthorizedRelativeFirstName: '',
                AuthorizedRelativeMiddleName: '',
                AuthorizedRelativeLastName: '',
                Remarks: '',
                FilePath: '',
                Signature: '',
            },
            OrderFormError: {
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
                TypeOfInterment: '',
                IsWithSetOfBones: '',
                NumberOfSetOfBones: '',
                IsFirstInterment: '',
                NameOfDecendent: '',
                LotDescription: '',
                TypeOfVault: '',
                TypeOfVaultRemarks: '',
                AuthorizedRelativeRelation: '',
                AuthorizedRelativeFirstName: '',
                AuthorizedRelativeMiddleName: '',
                AuthorizedRelativeLastName: '',
                Remarks: '',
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
                            this.CheckIfFileExists("IntermentOrderForms/" + response.data.ReferenceNo + " - Interment Order Form.pdf");

                            this.IntermentAppointment = response.data;
                            this.OrderForm.IntermentDate = moment(this.IntermentAppointment.DateOfInterment).format('YYYY-MM-DD');
                            this.OrderForm.LotDescription = this.IntermentAppointment.LotDescription;
                            this.OrderForm.PaNo = this.IntermentAppointment.PANo;
                            this.OrderForm.CoNo = this.IntermentAppointment.ReferenceNo;
                            this.OrderForm.IntermentAvailableTime = response.data.TimeOfAppointment + " - " + response.data.EndTimeOfAppointment;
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
                            this.OrderForm.OwnerFirstName = response.data.ProspectFirstName;
                            this.OrderForm.OwnerMiddleName = response.data.ProspectMiddleName;
                            this.OrderForm.OwnerLastName = response.data.ProspectSurname;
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
            GetIntermentOrderFormsByIntermentAppointmentId: function () {
                axios.get('../../api/Administration/GetIntermentOrderFormsByIntermentAppointmentId?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.HasSavedForms = true;
                            this.ClearForms();
                            this.OrderForm.OwnerFirstName = response.data.OwnerFirstName;
                            this.OrderForm.OwnerMiddleName = response.data.OwnerMiddleName;
                            this.OrderForm.OwnerLastName = response.data.OwnerLastName;
                            this.OrderForm.MobileNumber = response.data.MobileNumber;
                            this.OrderForm.EmailAddress = response.data.EmailAddress;
                            this.OrderForm.Address = response.data.Address;
                            this.OrderForm.RepresentativeFirstName = response.data.RepresentativeFirstName;
                            this.OrderForm.RepresentativeMiddleName = response.data.RepresentativeMiddleName;
                            this.OrderForm.RepresentativeLastName = response.data.RepresentativeLastName;
                            this.OrderForm.RepMobileNumber = response.data.RepMobileNumber;
                            this.OrderForm.RepEmailAddress = response.data.RepEmailAddress;
                            this.OrderForm.RepAddress = response.data.RepAddress;
                            this.OrderForm.CoNo = response.data.CoNo;
                            this.OrderForm.PaNo = response.data.PaNo;
                            this.OrderForm.IntermentDate = moment(response.data.IntermentDate).format('YYYY-MM-DD');
                            this.OrderForm.IntermentAvailableTime = response.data.IntermentAvailableTime;
                            this.OrderForm.Mortuary = response.data.Mortuary;
                            this.OrderForm.PlaceOfViewing = response.data.PlaceOfViewing;
                            this.OrderForm.VenueMassService = response.data.VenueMassService;
                            this.OrderForm.VenueMassServiceTime = response.data.VenueMassServiceTime;
                            this.OrderForm.TypeOfInterment = response.data.TypeOfInterment;
                            this.OrderForm.IsWithSetOfBones = response.data.IsWithSetOfBones;
                            this.OrderForm.NumberOfSetOfBones = response.data.NumberOfSetOfBones;
                            this.OrderForm.IsFirstInterment = response.data.IsFirstInterment;
                            this.OrderForm.NameOfDecendent = response.data.NameOfDecendent;
                            this.OrderForm.LotDescription = response.data.LotDescription;
                            this.OrderForm.TypeOfVault = response.data.TypeOfVault;
                            this.OrderForm.TypeOfVaultRemarks = response.data.TypeOfVaultRemarks;
                            this.OrderForm.AuthorizedRelativeRelation = response.data.AuthorizedRelativeRelation;
                            this.OrderForm.AuthorizedRelativeFirstName = response.data.AuthorizedRelativeFirstName;
                            this.OrderForm.AuthorizedRelativeMiddleName = response.data.AuthorizedRelativeMiddleName;
                            this.OrderForm.AuthorizedRelativeLastName = response.data.AuthorizedRelativeLastName;
                            this.OrderForm.FilePath = response.data.FilePath;
                            this.OrderForm.Remarks = response.data.Remarks;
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
                    this.OrderForm.Signature = signatureData;

                    var param = {
                        IntermentAppointmentId: this.OrderForm.IntermentAppointmentId,
                        OrId: this.OrderForm.OrId,
                        OwnerFirstName: this.OrderForm.OwnerFirstName,
                        OwnerMiddleName: this.OrderForm.OwnerMiddleName,
                        OwnerLastName: this.OrderForm.OwnerLastName,
                        MobileNumber: this.OrderForm.MobileNumber,
                        EmailAddress: this.OrderForm.EmailAddress,
                        Address: this.OrderForm.Address,
                        RepresentativeFirstName: this.OrderForm.RepresentativeFirstName,
                        RepresentativeMiddleName: this.OrderForm.RepresentativeMiddleName,
                        RepresentativeLastName: this.OrderForm.RepresentativeLastName,
                        RepAddress: this.OrderForm.RepAddress,
                        RepMobileNumber: this.OrderForm.RepMobileNumber,
                        RepEmailAddress: this.OrderForm.RepEmailAddress,
                        CoNo: this.OrderForm.CoNo,
                        PaNo: this.OrderForm.PaNo,
                        IntermentDate: this.OrderForm.IntermentDate,
                        IntermentAvailableTime: this.OrderForm.IntermentAvailableTime,
                        Mortuary: this.OrderForm.Mortuary,
                        PlaceOfViewing: this.OrderForm.PlaceOfViewing,
                        VenueMassService: this.OrderForm.VenueMassService,
                        VenueMassServiceTime: this.OrderForm.VenueMassServiceTime,
                        TypeOfInterment: this.OrderForm.TypeOfInterment,
                        IsWithSetOfBones: this.OrderForm.IsWithSetOfBones,
                        NumberOfSetOfBones: this.OrderForm.NumberOfSetOfBones,
                        IsFirstInterment: this.OrderForm.IsFirstInterment,
                        NameOfDecendent: this.OrderForm.NameOfDecendent,
                        LotDescription: this.OrderForm.LotDescription,
                        TypeOfVault: this.OrderForm.TypeOfVault,
                        TypeOfVaultRemarks: this.OrderForm.TypeOfVaultRemarks,
                        AuthorizedRelativeRelation: this.OrderForm.AuthorizedRelativeRelation,
                        AuthorizedRelativeFirstName: this.OrderForm.AuthorizedRelativeFirstName,
                        AuthorizedRelativeMiddleName: this.OrderForm.AuthorizedRelativeMiddleName,
                        AuthorizedRelativeLastName: this.OrderForm.AuthorizedRelativeLastName,
                        Remarks: this.OrderForm.Remarks,
                        Signature: this.OrderForm.Signature,
                    };
                    axios.post('../../api/Administration/GenerateIntermentOrderForm', param)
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
                    ReferenceNo: this.OrderForm.CoNo,
                    FormPath: "PreInterment",
                    FormType: "IntermentOrderForms",
                    FormName: " - Interment Order Form",
                    Form: "INTERMENT_ORDER_FORM",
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

                                this.GetIntermentOrderFormsByIntermentAppointmentId();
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
                    this.GenerateForms();
                }

                if (this.IsValidated) {
                    var param = {
                        IntermentAppointmentId: this.OrderForm.IntermentAppointmentId,
                        OrId: this.OrderForm.OrId,
                        OwnerFirstName: this.OrderForm.OwnerFirstName,
                        OwnerMiddleName: this.OrderForm.OwnerMiddleName,
                        OwnerLastName: this.OrderForm.OwnerLastName,
                        MobileNumber: this.OrderForm.MobileNumber,
                        EmailAddress: this.OrderForm.EmailAddress,
                        Address: this.OrderForm.Address,
                        RepresentativeFirstName: this.OrderForm.RepresentativeFirstName,
                        RepresentativeMiddleName: this.OrderForm.RepresentativeMiddleName,
                        RepresentativeLastName: this.OrderForm.RepresentativeLastName,
                        RepAddress: this.OrderForm.RepAddress,
                        RepMobileNumber: this.OrderForm.RepMobileNumber,
                        RepEmailAddress: this.OrderForm.RepEmailAddress,
                        CoNo: this.OrderForm.CoNo,
                        PaNo: this.OrderForm.PaNo,
                        IntermentDate: this.OrderForm.IntermentDate,
                        IntermentAvailableTime: this.OrderForm.IntermentAvailableTime,
                        Mortuary: this.OrderForm.Mortuary,
                        PlaceOfViewing: this.OrderForm.PlaceOfViewing,
                        VenueMassService: this.OrderForm.VenueMassService,
                        VenueMassServiceTime: this.OrderForm.VenueMassServiceTime,
                        TypeOfInterment: this.OrderForm.TypeOfInterment,
                        IsWithSetOfBones: this.OrderForm.IsWithSetOfBones,
                        NumberOfSetOfBones: this.OrderForm.NumberOfSetOfBones,
                        IsFirstInterment: this.OrderForm.IsFirstInterment,
                        NameOfDecendent: this.OrderForm.NameOfDecendent,
                        LotDescription: this.OrderForm.LotDescription,
                        TypeOfVault: this.OrderForm.TypeOfVault,
                        TypeOfVaultRemarks: this.OrderForm.TypeOfVaultRemarks,
                        AuthorizedRelativeRelation: this.OrderForm.AuthorizedRelativeRelation,
                        AuthorizedRelativeFirstName: this.OrderForm.AuthorizedRelativeFirstName,
                        AuthorizedRelativeMiddleName: this.OrderForm.AuthorizedRelativeMiddleName,
                        AuthorizedRelativeLastName: this.OrderForm.AuthorizedRelativeLastName,
                        FilePath: this.OrderForm.FilePath,
                        Remarks: this.OrderForm.Remarks,
                    };
                    axios.post('../../api/Administration/CreateIntermentOrderForm', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                Swal.fire({
                                    title: 'Success!',
                                    text: 'Interment Order Form has been successfully saved.',
                                    icon: 'success',
                                    confirmButtonText: 'DONE',
                                    allowOutsideClick: false, // Disable clicking outside to close
                                    backdrop: true // Show backdrop
                                }).then((result) => {
                                    if (result.isConfirmed) {
                                        this.GetIntermentOrderFormsByIntermentAppointmentId();
                                        this.GetIntermentAppointment();
                                        this.HasSavedForms = true;
                                    }
                                });
                            }
                            else {
                                appNotifier.Show('error', 'Interment', [response.data.Messages]);
                            }
                        });
                }
                else {
                    appNotifier.Show('error', '', ['One or more required item is empty. Please fill all the required items.']);
                }
            },
            ValidateForms: function () {
                let IsSuccess = true; // You can set this as true initially

                // Check for OwnerFirstName
                if (this.OrderForm.OwnerFirstName == "") {
                    this.OrderFormError.OwnerFirstName = "Owner first name is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.OwnerFirstName = "";
                }

                // Check for OwnerMiddleName
                if (this.OrderForm.OwnerMiddleName == "") {
                    this.OrderFormError.OwnerMiddleName = "Owner middle name is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.OwnerMiddleName = "";
                }

                // Check for OwnerLastName
                if (this.OrderForm.OwnerLastName == "") {
                    this.OrderFormError.OwnerLastName = "Owner last name is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.OwnerLastName = "";
                }

                // Check for MobileNumber
                if (this.OrderForm.MobileNumber == "") {
                    this.OrderFormError.MobileNumber = "Mobile number is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.MobileNumber = "";
                }

                // Check for EmailAddress
                if (this.OrderForm.EmailAddress == "") {
                    this.OrderFormError.EmailAddress = "Email address is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.EmailAddress = "";
                }

                // Check for Address
                if (this.OrderForm.Address == "") {
                    this.OrderFormError.Address = "Address is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.Address = "";
                }

                // Check for RepresentativeFirstName
                if (this.OrderForm.RepresentativeFirstName == "") {
                    this.OrderFormError.RepresentativeFirstName = "Representative first name is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.RepresentativeFirstName = "";
                }

                // Check for RepresentativeMiddleName
                if (this.OrderForm.RepresentativeMiddleName == "") {
                    this.OrderFormError.RepresentativeMiddleName = "Representative middle name is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.RepresentativeMiddleName = "";
                }

                // Check for RepresentativeLastName
                if (this.OrderForm.RepresentativeLastName == "") {
                    this.OrderFormError.RepresentativeLastName = "Representative last name is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.RepresentativeLastName = "";
                }

                // Check for RepAddress
                if (this.OrderForm.RepAddress == "") {
                    this.OrderFormError.RepAddress = "Representative address is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.RepAddress = "";
                }

                // Check for RepMobileNumber
                if (this.OrderForm.RepMobileNumber == "") {
                    this.OrderFormError.RepMobileNumber = "Representative mobile number is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.RepMobileNumber = "";
                }

                // Check for RepEmailAddress
                if (this.OrderForm.RepEmailAddress == "") {
                    this.OrderFormError.RepEmailAddress = "Representative email address is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.RepEmailAddress = "";
                }

                // Check for CoNo
                if (this.OrderForm.CoNo == "") {
                    this.OrderFormError.CoNo = "Company number is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.CoNo = "";
                }

                // Check for PaNo
                if (this.OrderForm.PaNo == "") {
                    this.OrderFormError.PaNo = "PA number is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.PaNo = "";
                }

                // Check for IntermentDate
                if (this.OrderForm.IntermentDate == "") {
                    this.OrderFormError.IntermentDate = "Interment date is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.IntermentDate = "";
                }

                // Check for IntermentAvailableTime
                if (this.OrderForm.IntermentAvailableTime == "") {
                    this.OrderFormError.IntermentAvailableTime = "Interment available time is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.IntermentAvailableTime = "";
                }

                // Check for Mortuary
                if (this.OrderForm.Mortuary == "") {
                    this.OrderFormError.Mortuary = "Mortuary is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.Mortuary = "";
                }

                // Check for PlaceOfViewing
                if (this.OrderForm.PlaceOfViewing == "") {
                    this.OrderFormError.PlaceOfViewing = "Place of viewing is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.PlaceOfViewing = "";
                }

                // Check for VenueMassService
                if (this.OrderForm.VenueMassService == "") {
                    this.OrderFormError.VenueMassService = "Venue mass service is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.VenueMassService = "";
                }

                // Check for VenueMassServiceTime
                if (this.OrderForm.VenueMassServiceTime == "") {
                    this.OrderFormError.VenueMassServiceTime = "Venue mass service time is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.VenueMassServiceTime = "";
                }

                // Check for TypeOfInterment
                if (this.OrderForm.TypeOfInterment == "") {
                    this.OrderFormError.TypeOfInterment = "Type of interment is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.TypeOfInterment = "";
                }

                // Check for IsWithSetOfBones
                if (this.OrderForm.IsWithSetOfBones) {
                    // Check for NumberOfSetOfBones
                    if (this.OrderForm.NumberOfSetOfBones == "") {
                        this.OrderFormError.NumberOfSetOfBones = "Number of set of bones is required.";
                        IsSuccess = false;
                    } else {
                        this.OrderFormError.NumberOfSetOfBones = "";
                    }
                }

                // Check for IsFirstInterment
                if (this.OrderForm.IsFirstInterment) {
                    // Check for NameOfDecendent
                    if (this.OrderForm.NameOfDecendent == "") {
                        this.OrderFormError.NameOfDecendent = "Name of decendent is required.";
                        IsSuccess = false;
                    } else {
                        this.OrderFormError.NameOfDecendent = "";
                    }
                }


                // Check for LotDescription
                if (this.OrderForm.LotDescription == "") {
                    this.OrderFormError.LotDescription = "Lot description is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.LotDescription = "";
                }

                // Check for TypeOfVault
                if (this.OrderForm.TypeOfVault == "") {
                    this.OrderFormError.TypeOfVault = "Type of vault is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.TypeOfVault = "";
                }

                // Check for TypeOfVaultRemarks
                if (this.OrderForm.TypeOfVaultRemarks == "") {
                    this.OrderFormError.TypeOfVaultRemarks = "Type of vault remarks are required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.TypeOfVaultRemarks = "";
                }

                // Check for AuthorizedRelativeRelation
                if (this.OrderForm.AuthorizedRelativeRelation == "") {
                    this.OrderFormError.AuthorizedRelativeRelation = "Authorized relative relation is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.AuthorizedRelativeRelation = "";
                }

                // Check for AuthorizedRelativeFirstName
                if (this.OrderForm.AuthorizedRelativeFirstName == "") {
                    this.OrderFormError.AuthorizedRelativeFirstName = "Authorized relative first name is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.AuthorizedRelativeFirstName = "";
                }

                // Check for AuthorizedRelativeMiddleName
                if (this.OrderForm.AuthorizedRelativeMiddleName == "") {
                    this.OrderFormError.AuthorizedRelativeMiddleName = "Authorized relative middle name is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.AuthorizedRelativeMiddleName = "";
                }

                // Check for AuthorizedRelativeLastName
                if (this.OrderForm.AuthorizedRelativeLastName == "") {
                    this.OrderFormError.AuthorizedRelativeLastName = "Authorized relative last name is required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.AuthorizedRelativeLastName = "";
                }

                // Check for Remarks
                if (this.OrderForm.Remarks == "") {
                    this.OrderFormError.Remarks = "Remarks are required.";
                    IsSuccess = false;
                } else {
                    this.OrderFormError.Remarks = "";
                }

                //if (this.SignaturePad.isEmpty()) {
                //    this.OrderFormError.Signature = "Client's signature is required.";
                //    IsSuccess = false;
                //}
                //else {
                //    this.OrderFormError.Signature = "";
                //}

                this.IsValidated = IsSuccess;
            },
            ClearForms: function () {
                this.OrderForm.MobileNumber = "";
                this.OrderForm.EmailAddress = "";
                this.OrderForm.Address = "";
                this.OrderForm.RepresentativeFirstName = "";
                this.OrderForm.RepresentativeMiddleName = "";
                this.OrderForm.RepresentativeLastName = "";
                this.OrderForm.RepMobileNumber = "";
                this.OrderForm.RepEmailAddress = "";
                this.OrderForm.RepAddress = "";
                this.OrderForm.Mortuary = "";
                this.OrderForm.PlaceOfViewing = "";
                this.OrderForm.VenueMassService = "";
                this.OrderForm.VenueMassServiceTime = "";
                this.OrderForm.TypeOfInterment = "";
                this.OrderForm.IsWithSetOfBones = "";
                this.OrderForm.NumberOfSetOfBones = "";
                this.OrderForm.IsFirstInterment = "";
                this.OrderForm.NameOfDecendent = "";
                this.OrderForm.TypeOfVault = "";
                this.OrderForm.TypeOfVaultRemarks = "";
                this.OrderForm.AuthorizedRelativeRelation = "";
                this.OrderForm.AuthorizedRelativeFirstName = "";
                this.OrderForm.AuthorizedRelativeMiddleName = "";
                this.OrderForm.AuthorizedRelativeLastName = "";
                this.OrderForm.Remarks = "";
                this.OrderForm.Signature = "";


                this.OrderFormError.OwnerFirstName = "";
                this.OrderFormError.OwnerMiddleName = "";
                this.OrderFormError.OwnerLastName = "";
                this.OrderFormError.MobileNumber = "";
                this.OrderFormError.EmailAddress = "";
                this.OrderFormError.Address = "";
                this.OrderFormError.RepresentativeFirstName = "";
                this.OrderFormError.RepresentativeMiddleName = "";
                this.OrderFormError.RepresentativeLastName = "";
                this.OrderFormError.RepMobileNumber = "";
                this.OrderFormError.RepEmailAddress = "";
                this.OrderFormError.RepAddress = "";
                this.OrderFormError.CoNo = "";
                this.OrderFormError.PaNo = "";
                this.OrderFormError.IntermentDate = "";
                this.OrderFormError.IntermentAvailableTime = "";
                this.OrderFormError.Mortuary = "";
                this.OrderFormError.PlaceOfViewing = "";
                this.OrderFormError.VenueMassService = "";
                this.OrderFormError.VenueMassServiceTime = "";
                this.OrderFormError.TypeOfInterment = "";
                this.OrderFormError.IsWithSetOfBones = "";
                this.OrderFormError.NumberOfSetOfBones = "";
                this.OrderFormError.IsFirstInterment = "";
                this.OrderFormError.NameOfDecendent = "";
                this.OrderFormError.LotDescription = "";
                this.OrderFormError.TypeOfVault = "";
                this.OrderFormError.TypeOfVaultRemarks = "";
                this.OrderFormError.AuthorizedRelativeRelation = "";
                this.OrderFormError.AuthorizedRelativeFirstName = "";
                this.OrderFormError.AuthorizedRelativeMiddleName = "";
                this.OrderFormError.AuthorizedRelativeLastName = "";
                this.OrderFormError.Remarks = "";
                this.OrderFormError.Signature = "";

                this.ClearSignature();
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
            this.GetIntermentOrderFormsByIntermentAppointmentId();
            this.GetIntermentAppointment();
            this.SetDropzone();
            $("#my-dropzone").dropzone();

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
})

