$(function () {

    var formData = new FormData();
    var fileReader = new FileReader();
    var model = new Vue({
        el: '#paramModel',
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
                DateTimeCompleted: '',
                PaintingOfInnerOrOuter: false,
                SealantOnRim: false,
                FilePath: '',
            },
            ParamError: {
                DateTimeCompleted: '',
                PaintingOfInnerOrOuter: '',
                SealantOnRim: '',
            },
            IntermentType: [],
            IntermentVaultType: [],
            SignatureCanvas: null,
            SignaturePad: null,
            IsValidated: false,
            HasSavedForms: false,
            IsFileExists: false,
            FileLink: false,
            PreparationItems: [],
            ReferenceTypeCode: 'GRAVESITE_PREPARATIONS',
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
                            this.CheckIfFileExists("IntermentGravesitePreparationsForms/" + response.data.ReferenceNo + " - Interment Gravesite Preparations.pdf");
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
                            // This part can be adjusted if owner info is needed elsewhere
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
                axios.get('../../api/Administration/GetIntermentGravesitePreparationsByIntermentAppointmentId?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.HasSavedForms = true;
                            this.ClearForms();

                            this.Param.PaintingOfInnerOrOuter = response.data.PaintingOfInnerOrOuter;
                            this.Param.SealantOnRim = response.data.SealantOnRim;
                            this.Param.DateTimeCompleted = response.data.DateTimeCompleted ? moment(response.data.DateTimeCompleted).format('YYYY-MM-DDTHH:mm') : '';
                            this.Param.FilePath = app.notNullOrUndefined(response.data.FilePath) ? response.data.FilePath : "";

                        }
                        else {
                            this.HasSavedForms = false;
                            this.GetIntermentAppointment();
                        }
                    });
            },
            GetPreparationItems: function () {
                axios.get('../../api/Administration/GetIntermentSetupByProjectCodeIntermentAppointmentIdReferenceTypeCode?projectCode=' + projectCode + '&appointmentId=' + appointmentId + '&referenceTypeCode=' + this.ReferenceTypeCode)
                    .then(response => {
                        if (app.listnotNullOrUndefined(response.data)) {
                            var preparationItems = [];
                            $.each(response.data, function (i, v) {
                                preparationItems.push({
                                    Id: v.Id,
                                    ReferenceTypeCode: v.ReferenceTypeCode,
                                    ReferenceCode: v.ReferenceCode,
                                    IntermentAppointmentId: v.IntermentAppointmentId,
                                    ProjectCode: v.ProjectCode,
                                    Number: v.Number,
                                    Name: v.Name,
                                    IsNeeded: v.IsNeeded,
                                    IsInPlace: v.IsInPlace,
                                    DateAndTimeCompleted: v.DateAndTimeCompleted,
                                });
                            });
                            preparationItems.sort((a, b) => a.Number - b.Number);
                            this.PreparationItems = preparationItems;
                        }
                        else {
                            axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=' + this.ReferenceTypeCode)
                                .then(response => {
                                    var preparationItems = [];
                                    var model = this;
                                    $.each(response.data, function (i, v) {
                                        preparationItems.push({
                                            ReferenceTypeCode: model.ReferenceTypeCode,
                                            ReferenceCode: v.Code,
                                            IntermentAppointmentId: appointmentId,
                                            ProjectCode: projectCode,
                                            Number: v.Code.replace(/\D/g, ''),
                                            Name: v.Name,
                                            IsNeeded: false,
                                            IsInPlace: false,
                                            DateAndTimeCompleted: '',
                                        });
                                    });
                                    preparationItems.sort((a, b) => a.Number - b.Number);
                                    this.PreparationItems = preparationItems;
                                }); }
                    });
            },
            GenerateForms: function () {
                this.ValidateForms();

                if (this.IsValidated) {
                    const signatureData = this.SignaturePad.toDataURL();
                    this.Param.Signature = signatureData;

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
                if (Dropzone.instances.length > 0) {
                    Dropzone.instances.forEach((dz) => {
                        if (dz.element === myDropzoneElement) {
                            dz.destroy();
                        }
                    });
                }
                Dropzone.options.myDropzone = {
                    paramName: "file",
                    maxFiles: 1,
                    maxFilesize: 10, // MB
                    addRemoveLinks: true,
                    acceptedFiles: ".jpeg,.jpg,.png,.gif,.pdf",
                    init: function () {
                        this.on("success", function (file, response) {
                            appNotifier.Show('success', 'Interment Forms', ['File uploaded successfully.']);
                        });
                        this.on("error", function (file, errorMessage) {
                        });
                        this.on("addedfile", function (file) {
                            if (this.files.length > 1) {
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
                        });
                    },
                    accept: function (file, done) {
                        if (file.size > 10 * 1024 * 1024) {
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
                    FormType: "IntermentGravesitePreparationsForms",
                    FormName: " - Interment Gravesite Preparations Form",
                    Form: "INTERMENT_" + this.ReferenceTypeCode + "_FORM",
                };
                formData.append('intermentForms', JSON.stringify(param));
                axios.post('../../api/Administration/UploadForms', formData)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (response.data.IsSuccessful) {
                                formData.delete('intermentFormsFile');
                                Dropzone.autoDiscover = false;
                                const myDropzoneElement = document.getElementById("my-dropzone");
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
                                    allowOutsideClick: false,
                                    backdrop: true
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
                link.href = filePath;
                link.download = filePath.split('/').pop();
                link.click();
            },
            Save: function () {
                this.ValidateForms();
                if (this.IsValidated) {
                    var param = {
                        PreparationItems: this.PreparationItems,
                        Param: this.Param,
                    };
                    axios.post('../../api/Administration/CreateGravesitePreparations', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                Swal.fire({
                                    title: 'Success!',
                                    text: 'Interment Gravesite Preparations has been successfully saved.',
                                    icon: 'success',
                                    confirmButtonText: 'DONE',
                                    allowOutsideClick: false,
                                    backdrop: true
                                }).then((result) => {
                                    if (result.isConfirmed) {
                                        this.GetByIntermentAppointmentId();
                                        this.GetIntermentAppointment();
                                        this.GetPreparationItems();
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
                let IsSuccess = true;


                //$.each(this.PreparationItems, function (i, v) {
                //    if (v.DateAndTimeCompleted == "") {
                //        IsSuccess = false;
                //    }
                //});

                if (this.Param.DateTimeCompleted == "") {
                    this.ParamError.DateTimeCompleted = "Date and Time Completed is required.";
                    IsSuccess = false;
                } else {
                    this.ParamError.DateTimeCompleted = "";
                }

                if (this.Param.PaintingOfInnerOrOuter === null || this.Param.PaintingOfInnerOrOuter === '') {
                    this.ParamError.PaintingOfInnerOrOuter = "Please select an option for Painting.";
                    IsSuccess = false;
                } else {
                    this.ParamError.PaintingOfInnerOrOuter = "";
                }

                if (this.Param.SealantOnRim === null || this.Param.SealantOnRim === '') {
                    this.ParamError.SealantOnRim = "Please select an option for Sealant.";
                    IsSuccess = false;
                } else {
                    this.ParamError.SealantOnRim = "";
                }

                this.IsValidated = IsSuccess;
            },
            ClearForms: function () {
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
            this.GetPreparationItems();
            this.SetDropzone();
            $("#my-dropzone").dropzone();
        }
    });
});