$(function () {

    var formData = new FormData();
    var fileReader = new FileReader();
    var model = new Vue({
        el: '#intermentWorkflowModel',
        data: {
            APIURL: pscAPI,
            AppointmentId: appointmentId,
            ProjectCode: projectCode,
            IntermentAppointment: [],
            IntermentAppointmentDetails: [],
            IntermentAppointmentFees: [],
            IntermentAppointmentRequirements: [],
            CustomerFeedbackQuestions: [],
            AdditionalCustomerFeedbackQuestions: [],
            NameOfClient: '',
            AdministeredBy: '',
            Comments: '',
            CustomerFeedbackAnswers: [],
            ErrorModel: {
                NameOfClient: '',
                AdministeredBy: '',
                Comments: '',
            },
            VaultPreparations: {
                IntermentAppointmentId: appointmentId,
                IntermentAppointmentDetailsId: '',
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
                IntermentAppointmentDetailsId: '',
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
            MarbleEngravingForm: {
                IntermentAppointmentId: appointmentId,
                IntermentAppointmentDetailsId: '',
                IOReference: '',
                ORNumber: '',
                IntermentDate: '',
                Amount: '',
                Color: '',
                FontColor: '',
                Lettering: '',
                Size1: '',
                Size2: '',
                Size3: '',
                HasQR: false,
                Character: '',
                FarewellInscription: '',
                SpecialRemarks: '',
                FilePath: '',
                Remarks: '',
            },
            MarbleEngravingFormError: {
                IntermentAppointmentId: '',
                IntermentAppointmentDetailsId: '',
                IOReference: '',
                ORNumber: '',
                IntermentDate: '',
                Amount: '',
                Color: '',
                FontColor: '',
                Lettering: '',
                Size1: '',
                Size2: '',
                Size3: '',
                HasQR: '',
                Character: '',
                FarewellInscription: '',
                SpecialRemarks: '',
                FilePath: '',
                Remarks: '',
            },
            ContractDetails: {
                ContractId: '',
                ContractKey: '',
                PANo: '',
                Lot: '',
                Project: '',
                ProjectDescription: '',
                TimeOfInterment: '',
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                Balance: 0,
                BalanceFormatted: '',
                PaymentStatus: '',
                Note: '',
                Age: 0,
                MarbleCharacter: '',
                MarbleMessage: '',
                AuthorizedPerson: '',
                MarbleEpitaph: '',
                MarbleDate: '',
                EpitaphImageURL: '/Content/Images/epitaph-icon-transparent.png',
                FuneralHomeName: '',
                FuneralHomeAddress: '',
                FuneralContactNo: '',
                EpitaphText: '',
                IsPartialPayment: false,
                PartialPayment: 0,
                SelectedBodyType: '',
                MainIntermentBodyType: '',
                Rider: '',
                DateOfAppointment: '',
                TimeOfAppointment: '',
                EndTimeOfAppointment: '',
                TypeOfDay: '',
                Representative: '',
                RepRelationToOwner: '',
                RepMobileNumber: '',
                RepAddress: '',
            },
            IntermentDetails: [],
            SecondIntermentDetails: [],
            HasFirstInterment: false,
            HasSecondInterment: false,
            IsCustomFarewellInscription: false,
        },
        methods: {
            GetIntermentAppointment: function () {
                axios.get('../../api/Administration/GetIntermentAppointmentById?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.IntermentAppointment = response.data;
                            this.GetIntermentAppointmentDetails(appointmentId);
                            this.GetIntermentInfo(response.data.PANo);
                        }
                    });
            },
            GetIntermentAppointmentDetails: function (id) {
                axios.get('../../api/Administration/GetIntermentAppointmentDetailsByAppointmentId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.IntermentAppointmentDetails = response.data.intermentAppointmentDetails;
                            this.IntermentAppointmentFees = response.data.intermentFees;
                            this.IntermentAppointmentRequirements = response.data.intermentRequirements;
                            var totalFees = 0;

                            $.each(this.IntermentAppointmentFees, function (i, v) {
                                totalFees = totalFees + v.Amount;
                            });

                            this.TotalFees = totalFees;
                        }
                    });
            },
            //Marble Engraving Form
            GetIntermentInfo: function (PANo) {
                console.log(this.IntermentAppointment)
                var pc = this.Project;
                axios.get(this.APIURL + '/api/Reference/GetContractByPaNoProject?paNumber=' + PANo + '&projectCode=' + this.ProjectCode)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.ContractIdKey = response.data.ComposedId.toUpperCase();
                            this.ContractDetails.ContractId = this.ContractIdKey.split("_").shift();
                            this.ContractDetails.ContractKey = this.ContractIdKey.split("_").pop();
                            axios.get(this.APIURL + '/api/Reference/GetIntermentsByContractProj?ContractIdKey=' + this.ContractIdKey + '&ProjectCode=' + this.ProjectCode)
                                .then(response => {
                                    if (app.notNullOrUndefined(response.data)) {

                                        var IntermentDetails = response.data[0].IntermentDetails;
                                        var IntermentDetailsList = [];
                                        var HasFirstInterment;

                                        $.each(IntermentDetails, function (i, v) {

                                            //Set interment body type description
                                            var IntermentBodyType;
                                            if (v.IntermentBodyType == 'B') {
                                                IntermentBodyType = 'bone';
                                            }
                                            else if (v.IntermentBodyType == 'BB') {
                                                IntermentBodyType = 'bone interment with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'BBB') {
                                                IntermentBodyType = 'bone interment with 2 bone riders';
                                            }
                                            else if (v.IntermentBodyType == 'F') {
                                                IntermentBodyType = 'full body';
                                            }
                                            else if (v.IntermentBodyType == 'FB') {
                                                IntermentBodyType = 'fullbody with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'FBB') {
                                                IntermentBodyType = 'fullbody with 2 bone riders';
                                            }

                                            IntermentDetailsList.push({
                                                DateOfBirth: v.DateOfBirth,
                                                DateOfDeath: v.DateOfDeath,
                                                DateOfInterment: v.DateOfInterment,
                                                IntermentBodyType: IntermentBodyType.toUpperCase(),
                                                IntermentRemarks: v.IntermentRemarks,
                                                IsSeniorCitizen: v.IsSeniorCitizen,
                                                DeceasedFirstName: v.DeceasedFirstName,
                                                DeceasedMiddleName: v.DeceasedMiddleName,
                                                DeceasedLastName: v.DeceasedLastName,
                                                Index: i,
                                            });

                                            HasFirstInterment = v.FirstInterment;
                                        });


                                        this.HasFirstInterment = HasFirstInterment;
                                        this.IntermentDetails = IntermentDetailsList;


                                        var SecondIntermentDetails = response.data[1].IntermentDetails;
                                        var SecondIntermentDetailsList = [];
                                        var HasSecondInterment;
                                        $.each(SecondIntermentDetails, function (i, v) {

                                            //Set interment body type description
                                            var IntermentBodyType;
                                            if (v.IntermentBodyType == 'B') {
                                                IntermentBodyType = 'bone';
                                            }
                                            else if (v.IntermentBodyType == 'BB') {
                                                IntermentBodyType = 'bone interment with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'BBB') {
                                                IntermentBodyType = 'bone interment with 2 bone riders';
                                            }
                                            else if (v.IntermentBodyType == 'F') {
                                                IntermentBodyType = 'full body';
                                            }
                                            else if (v.IntermentBodyType == 'FB') {
                                                IntermentBodyType = 'fullbody with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'FBB') {
                                                IntermentBodyType = 'fullbody with 2 bone riders';
                                            }

                                            SecondIntermentDetailsList.push({
                                                DateOfBirth: v.DateOfBirth,
                                                DateOfDeath: v.DateOfDeath,
                                                DateOfInterment: v.DateOfInterment,
                                                IntermentBodyType: IntermentBodyType.toUpperCase(),
                                                IntermentRemarks: v.IntermentRemarks,
                                                IsSeniorCitizen: v.IsSeniorCitizen,
                                                DeceasedFirstName: v.DeceasedFirstName,
                                                DeceasedMiddleName: v.DeceasedMiddleName,
                                                DeceasedLastName: v.DeceasedLastName,
                                                Index: i,
                                            });


                                            HasSecondInterment = v.SecondInterment;
                                        });

                                        this.HasSecondInterment = HasSecondInterment;
                                        this.SecondIntermentDetails = SecondIntermentDetailsList;
                                    }
                                });
                        }
                    });
            },
            /* endregion */

            /* region: Vault Preparations Functions */
            ClearVaultPreparations: function () {
                this.VaultPreparations.ProjectCode = projectCode;
                this.VaultPreparations.IntermentAppointmentId = appointmentId;
                this.VaultPreparations.IntermentAppointmentDetailsId = "";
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
            GetVaultPreparations: function (id) {
                axios.get('../../api/Administration/GetVaultPreparationsByIntermentAppointmentDetailsId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.ClearVaultPreparations();
                            this.VaultPreparations.ProjectCode = projectCode;
                            this.VaultPreparations.IntermentAppointmentId = appointmentId;
                            this.VaultPreparations.IntermentAppointmentDetailsId = id;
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
            SaveVaultPreparations: function (id) {
                this.VaultPreparations.ProjectCode = projectCode;
                this.VaultPreparations.IntermentAppointmentId = appointmentId;
                this.VaultPreparations.IntermentAppointmentDetailsId = id;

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
                    console.log(this.VaultPreparations)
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
                                        this.GetVaultPreparations(id);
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
            /* endregion */

            /* region: Customer Feedback Functions */
            ClearCustomerFeedback: function () {
                this.NameOfClient = '';
                this.AdministeredBy = '';
                this.Comments = '';

                this.ErrorModel.NameOfClient = '';
                this.ErrorModel.AdministeredBy = '';
                this.ErrorModel.Comments = '';

                this.GetCustomerFeedbackQuestions(this.AppointmentId);
            },
            GetCustomerFeedbackQuestions: function (AppointmentId) {
                axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=CUSTOMER_FEEDBACK')
                    .then(response => {
                        var questions = [];
                        $.each(response.data, function (i, v) {
                            questions.push({
                                ReferenceTypeCode: 'CUSTOMER_FEEDBACK',
                                ReferenceCode: v.Code,
                                Question: v.Name,
                                Rate: '',
                                Number: v.Code.replace(/\D/g, ''),
                                IntermentAppointmentId: AppointmentId,
                                ProjectCode: projectCode,
                            });
                        });
                        questions.sort((a, b) => a.Number - b.Number);
                        this.CustomerFeedbackQuestions = questions;
                    });

                axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=CUSTOMER_FEEDBACK_ADDITIONAL')
                    .then(response => {
                        var additionalQuestions = [];
                        $.each(response.data, function (i, v) {
                            additionalQuestions.push({
                                ReferenceTypeCode: 'CUSTOMER_FEEDBACK_ADDITIONAL',
                                ReferenceCode: v.Code,
                                Question: v.Name,
                                Answer: '',
                                Number: v.Code.replace(/\D/g, ''),
                                IntermentAppointmentId: AppointmentId,
                                ProjectCode: projectCode,
                            });
                        });
                        additionalQuestions.sort((a, b) => a.Number - b.Number);
                        this.AdditionalCustomerFeedbackQuestions = additionalQuestions;
                    });
            },
            SubmitAnswer: function () {
                var IsSuccess = true;

                if (this.NameOfClient == "") {
                    this.ErrorModel.NameOfClient = "Name of Client/Representative is required."
                    IsSuccess = false
                }
                else {
                    this.ErrorModel.NameOfClient = ""
                }
                if (this.AdministeredBy == "") {
                    this.ErrorModel.AdministeredBy = "Survey Administered By is required."
                    IsSuccess = false
                }
                else {
                    this.ErrorModel.AdministeredBy = ""
                }
                if (this.Comments == "") {
                    this.ErrorModel.Comments = "Comments/Feedback is required."
                    IsSuccess = false
                }
                else {
                    this.ErrorModel.Comments = ""
                }

                $.each(this.CustomerFeedbackQuestions, function (i, v) {
                    if (v.Rate == "") {
                        IsSuccess = false;
                    }
                });
                $.each(this.AdditionalCustomerFeedbackQuestions, function (i, v) {
                    if (v.Answer == "") {
                        IsSuccess = false;
                    }
                });
                if (IsSuccess) {
                    var param = {
                        IntermentAppointmentId: this.AppointmentId,
                        ProjectCode: this.ProjectCode,
                        NameOfClient: this.NameOfClient,
                        AdministeredBy: this.AdministeredBy,
                        Comments: this.Comments,
                        CustomerFeedbackQuestions: this.CustomerFeedbackQuestions,
                        AdditionalCustomerFeedbackQuestions: this.AdditionalCustomerFeedbackQuestions,
                    };

                    axios.post('../../api/Administration/CreateCustomerFeedback', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                Swal.fire({
                                    title: 'Success!',
                                    text: 'Customer Feedback has been successfully submitted.',
                                    icon: 'success',
                                    confirmButtonText: 'DONE',
                                    allowOutsideClick: false, // Disable clicking outside to close
                                    backdrop: true // Show backdrop
                                }).then((result) => {
                                    if (result.isConfirmed) {
                                        this.ClearCustomerFeedback();
                                    }
                                });
                            }
                            else {
                                appNotifier.Show('error', 'Customer Feedback', [response.data.Messages]);
                            }
                        });
                }
                else {
                    appNotifier.Show('error', 'Customer Feedback', ['One or more item has not yet been answered. Please fill all the questions.']);
                }
            },
        },

        /* endregion */

        mounted: function () {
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
                dateFormat: "yy-mm-dd", // Set the date format to YYYY-MM-DD
            });

            this.GetIntermentAppointment();
            this.GetCustomerFeedbackQuestions(this.AppointmentId);
        }
    });

})

