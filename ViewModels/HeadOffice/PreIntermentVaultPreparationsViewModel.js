$(function () {

    var formData = new FormData();
    var fileReader = new FileReader();
    var model = new Vue({
        el: '#vaultPreparationsFormModel',
        data: {
            APIURL: pscAPI,
            baseURL: window.location.origin,
            AppointmentId: appointmentId,
            ProjectCode: projectCode,
            PurchaseAgreementNumber: paNo,
            IntermentAppointment: [],
            IntermentAppointmentDetails: [],
            VaultPreparations: {
                IntermentAppointmentId: appointmentId,
                Length: '',
                Width: '',
                Height: '',
                ValidatedBy: '',
                DateValidated: '',
                TypeOfVault: '',
                ConstructedVaultValidator: '',
                ConstructedVaultValidationDate: '',
                SizeOfVaultValidator: '',
                SizeOfVaultValidationDate: '',
                HasVaultIssue: false,
                DetailsOfIssue: '',
                DateReported: '',
                Resolution: '',
                PersonResponsible: '',
            },
            VaultPreparationsError: {
                IntermentAppointmentId: '',
                Length: '',
                Width: '',
                Height: '',
                ValidatedBy: '',
                DateValidated: '',
                TypeOfVault: '',
                ConstructedVaultValidator: '',
                ConstructedVaultValidationDate: '',
                SizeOfVaultValidator: '',
                SizeOfVaultValidationDate: '',
                DetailsOfIssue: '',
                DateReported: '',
                Resolution: '',
                PersonResponsible: '',
            },
            SelectedVaultPreparations: [],
        },
        methods: {
            BackToWorkflow: function () {
                window.location.href = "/HeadOffice/Interment/Workflow?Id=" + appointmentId + "&ProjectCode=" + projectCode + "&PurchaseAgreementNumber=" + paNo;
            },
            GetIntermentAppointment: function () {
                axios.get('../../api/Administration/GetIntermentAppointmentById?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.IntermentAppointment = response.data;
                            this.GetIntermentAppointmentDetails(appointmentId);
                            this.GetVaultPreparations(appointmentId);
                        }
                    });
            },
            GetIntermentAppointmentDetails: function (id) {
                axios.get('../../api/Administration/GetIntermentAppointmentDetailsByAppointmentId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.IntermentAppointmentDetails = response.data.intermentAppointmentDetails;
                            this.GetVaultPreparations();
                        }
                    });
            },
            GetVaultPreparations: function () {
                axios.get('../../api/Administration/GetVaultPreparationsByIntermentAppointmentId?id=' + this.AppointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.ClearVaultPreparations();
                            this.VaultPreparations.ProjectCode = projectCode;
                            this.VaultPreparations.IntermentAppointmentId = this.AppointmentId;
                            this.VaultPreparations.Length = response.data.Length;
                            this.VaultPreparations.Width = response.data.Width;
                            this.VaultPreparations.Height = response.data.Height;
                            this.VaultPreparations.ValidatedBy = response.data.ValidatedBy;
                            this.VaultPreparations.DateValidated = new Date(response.data.DateValidated).toISOString().split('T')[0];
                            this.VaultPreparations.TypeOfVault = response.data.TypeOfVault;
                            this.VaultPreparations.ConstructedVaultValidator = response.data.ConstructedVaultValidator;
                            this.VaultPreparations.ConstructedVaultValidationDate = new Date(response.data.ConstructedVaultValidationDate).toISOString().split('T')[0];
                            this.VaultPreparations.SizeOfVaultValidator = response.data.SizeOfVaultValidator;
                            this.VaultPreparations.SizeOfVaultValidationDate = new Date(response.data.SizeOfVaultValidationDate).toISOString().split('T')[0];
                            this.VaultPreparations.HasVaultIssue = response.data.HasVaultIssue;
                            this.VaultPreparations.DetailsOfIssue = response.data.DetailsOfIssue;
                            this.VaultPreparations.DateReported = new Date(response.data.DateReported).toISOString().split('T')[0];
                            this.VaultPreparations.Resolution = response.data.Resolution;
                            this.VaultPreparations.PersonResponsible = response.data.PersonResponsible;
                        }
                        else {
                            this.ClearVaultPreparations();
                        }
                    });
            },
            SaveVaultPreparations: function () {
                this.VaultPreparations.ProjectCode = projectCode;
                this.VaultPreparations.IntermentAppointmentId = appointmentId;

                var IsSuccess = true;
                if (this.VaultPreparations.Length == "") {
                    this.VaultPreparationsError.Length = "Length is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.Length = ""
                }

                if (this.VaultPreparations.Width == "") {
                    this.VaultPreparationsError.Width = "Width is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.Width = ""
                }

                if (this.VaultPreparations.Height == "") {
                    this.VaultPreparationsError.Height = "Height is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.Height = ""
                }

                if (this.VaultPreparations.ValidatedBy == "") {
                    this.VaultPreparationsError.ValidatedBy = "Validated By is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.ValidatedBy = ""
                }

                if (this.VaultPreparations.DateValidated == "") {
                    this.VaultPreparationsError.DateValidated = "Date Validated is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.DateValidated = ""
                }

                if (this.VaultPreparations.TypeOfVault == "") {
                    this.VaultPreparationsError.TypeOfVault = "Type Of Vault is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.TypeOfVault = ""
                }

                if (this.VaultPreparations.ConstructedVaultValidator == "") {
                    this.VaultPreparationsError.ConstructedVaultValidator = "Validator is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.ConstructedVaultValidator = ""
                }

                if (this.VaultPreparations.ConstructedVaultValidationDate == "") {
                    this.VaultPreparationsError.ConstructedVaultValidationDate = "Date Of Validation is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.ConstructedVaultValidationDate = ""
                }

                if (this.VaultPreparations.SizeOfVaultValidator == "") {
                    this.VaultPreparationsError.SizeOfVaultValidator = "Validator is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.SizeOfVaultValidator = ""
                }

                if (this.VaultPreparations.SizeOfVaultValidationDate == "") {
                    this.VaultPreparationsError.SizeOfVaultValidationDate = "Date Of Validation is required."
                    IsSuccess = false;
                }
                else {
                    this.VaultPreparationsError.SizeOfVaultValidationDate = ""
                }

                if (this.VaultPreparations.HasVaultIssue) {
                    if (this.VaultPreparations.DetailsOfIssue == "") {
                        this.VaultPreparationsError.DetailsOfIssue = "Details Of Issue is required."
                        IsSuccess = false;
                    }
                    else {
                        this.VaultPreparationsError.DetailsOfIssue = ""
                    }
                    if (this.VaultPreparations.DateReported == "") {
                        this.VaultPreparationsError.DateReported = "Date Reported is required."
                        IsSuccess = false;
                    }
                    else {
                        this.VaultPreparationsError.DateReported = ""
                    }
                    if (this.VaultPreparations.Resolution == "") {
                        this.VaultPreparationsError.Resolution = "Resolution is required."
                        IsSuccess = false;
                    }
                    else {
                        this.VaultPreparationsError.Resolution = ""
                    }
                    if (this.VaultPreparations.PersonResponsible == "") {
                        this.VaultPreparationsError.PersonResponsible = "Person Responsible is required."
                        IsSuccess = false;
                    }
                    else {
                        this.VaultPreparationsError.PersonResponsible = ""
                    }
                }


                if (IsSuccess) {
                    //var param = {
                    //    VaultPreparations: this.VaultPreparations,
                    //};
                    axios.post('../../api/Administration/CreateVaultPreparations', this.VaultPreparations)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                Swal.fire({
                                    title: 'Success!',
                                    text: 'Vault Preparation has been successfully submitted.',
                                    icon: 'success',
                                    confirmButtonText: 'DONE',
                                    allowOutsideClick: false, // Disable clicking outside to close
                                    backdrop: true // Show backdrop
                                }).then((result) => {
                                    if (result.isConfirmed) {
                                        this.GetIntermentAppointment();
                                        this.GetVaultPreparations(appointmentId);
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
            ClearVaultPreparations: function () {
                this.VaultPreparations.ProjectCode = projectCode;
                this.VaultPreparations.IntermentAppointmentId = appointmentId;
                this.VaultPreparations.Length = "";
                this.VaultPreparations.Width = "";
                this.VaultPreparations.Height = "";
                this.VaultPreparations.ValidatedBy = "";
                this.VaultPreparations.DateValidated = "";
                this.VaultPreparations.TypeOfVault = "";
                this.VaultPreparations.ConstructedVaultValidator = "";
                this.VaultPreparations.ConstructedVaultValidationDate = "";
                this.VaultPreparations.SizeOfVaultValidator = "";
                this.VaultPreparations.SizeOfVaultValidationDate = "";
                this.VaultPreparations.HasVaultIssue = "";
                this.VaultPreparations.DetailsOfIssue = "";
                this.VaultPreparations.DateReported = "";
                this.VaultPreparations.Resolution = "";
                this.VaultPreparations.PersonResponsible = "";


                this.VaultPreparationsError.Length = "";
                this.VaultPreparationsError.Width = "";
                this.VaultPreparationsError.Height = "";
                this.VaultPreparationsError.ValidatedBy = "";
                this.VaultPreparationsError.DateValidated = "";
                this.VaultPreparationsError.TypeOfVault = "";
                this.VaultPreparationsError.ConstructedVaultValidator = "";
                this.VaultPreparationsError.ConstructedVaultValidationDate = "";
                this.VaultPreparationsError.SizeOfVaultValidator = "";
                this.VaultPreparationsError.SizeOfVaultValidationDate = "";
                this.VaultPreparationsError.HasVaultIssue = "";
                this.VaultPreparationsError.DetailsOfIssue = "";
                this.VaultPreparationsError.DateReported = "";
                this.VaultPreparationsError.Resolution = "";
                this.VaultPreparationsError.PersonResponsible = "";
            },
        },
        mounted: function () {
            this.GetIntermentAppointment();
        }
    });

    //Javascript Outside Vue
})

