$(function () {

    var formData = new FormData();
    var fileReader = new FileReader();
    var model = new Vue({
        el: '#paramModel',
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
            Feedbacks: [],
            SelectedFeedback: [],
            IsAdding: false,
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
            AddNew: function () {
                this.IsAdding = true;
                this.ClearCustomerFeedback();
            },
            GetCustomerFeedbackByIntermentAppointmentIdList: function () {
                axios.get('../../api/Administration/GetCustomerFeedbackByIntermentAppointmentIdList?id=' + appointmentId)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Feedbacks = response.data;
                        }
                    });
            },
            GetCustomerFeedbackById: function (id) {
                this.IsAdding = false;

                axios.get('../../api/Administration/GetCustomerFeedbackById?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.NameOfClient = response.data.NameOfClient;
                            this.AdministeredBy = response.data.AdministeredBy;
                            this.Comments = response.data.Comments;

                            axios.get('../../api/Administration/GetIntermentSetupByProjectCodeCustomerFeedbackIdReferenceTypeCode?projectCode=' + projectCode + '&customerFeedbackId=' + id + '&referenceTypeCode=CUSTOMER_FEEDBACK')
                                .then(response => {
                                    if (app.listnotNullOrUndefined(response.data)) {
                                        var CustomerFeedbackQuestions = [];
                                        $.each(response.data, function (i, v) {
                                            CustomerFeedbackQuestions.push({
                                                Id: v.Id,
                                                ReferenceTypeCode: v.ReferenceTypeCode,
                                                ReferenceCode: v.Code,
                                                Question: v.Question,
                                                Rate: v.Rate,
                                                Number: v.Number,
                                                IntermentAppointmentId: v.IntermentAppointmentId,
                                                ProjectCode: projectCode,
                                            });
                                        });
                                        CustomerFeedbackQuestions.sort((a, b) => a.Number - b.Number);
                                        this.CustomerFeedbackQuestions = CustomerFeedbackQuestions;
                                    }
                                });

                            axios.get('../../api/Administration/GetIntermentSetupByProjectCodeCustomerFeedbackIdReferenceTypeCode?projectCode=' + projectCode + '&customerFeedbackId=' + id + '&referenceTypeCode=CUSTOMER_FEEDBACK_ADDITIONAL')
                                .then(response => {
                                    if (app.listnotNullOrUndefined(response.data)) {
                                        var AdditionalCustomerFeedbackQuestions = [];
                                        $.each(response.data, function (i, v) {
                                            AdditionalCustomerFeedbackQuestions.push({
                                                Id: v.Id,
                                                ReferenceTypeCode: v.ReferenceTypeCode,
                                                ReferenceCode: v.Code,
                                                Question: v.Question,
                                                Answer: v.Answer,
                                                Number: v.Number,
                                                IntermentAppointmentId: v.IntermentAppointmentId,
                                                ProjectCode: projectCode,
                                            });
                                        });
                                        AdditionalCustomerFeedbackQuestions.sort((a, b) => a.Number - b.Number);
                                        this.AdditionalCustomerFeedbackQuestions = AdditionalCustomerFeedbackQuestions;
                                    }
                                });
                        }
                    });
            },

            /* region: Customer Feedback Functions */
            ClearCustomerFeedback: function () {
                this.NameOfClient = '';
                this.AdministeredBy = '';
                this.Comments = '';

                this.ErrorModel.NameOfClient = '';
                this.ErrorModel.AdministeredBy = '';
                this.ErrorModel.Comments = '';

                this.CustomerFeedbackQuestions = [];
                this.AdditionalCustomerFeedbackQuestions = [];
                this.GetCustomerFeedbackQuestions();
            },
            GetCustomerFeedbackQuestions: function () {
                axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=CUSTOMER_FEEDBACK')
                    .then(response => {
                        var CustomerFeedbackQuestions = [];
                        var model = this;
                        $.each(response.data, function (i, v) {
                            CustomerFeedbackQuestions.push({
                                ReferenceTypeCode: 'CUSTOMER_FEEDBACK',
                                ReferenceCode: v.Code,
                                Question: v.Name,
                                Rate: '',
                                Number: v.Code.replace(/\D/g, ''),
                                IntermentAppointmentId: appointmentId,
                                ProjectCode: projectCode,
                            });
                        });
                        CustomerFeedbackQuestions.sort((a, b) => a.Number - b.Number);
                        this.CustomerFeedbackQuestions = CustomerFeedbackQuestions;

                        axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=CUSTOMER_FEEDBACK_ADDITIONAL')
                            .then(response => {
                                console.log(response.data)
                                var AdditionalCustomerFeedbackQuestions = [];
                                var model = this;
                                $.each(response.data, function (i, v) {
                                    AdditionalCustomerFeedbackQuestions.push({
                                        ReferenceTypeCode: 'CUSTOMER_FEEDBACK_ADDITIONAL',
                                        ReferenceCode: v.Code,
                                        Question: v.Name,
                                        Answer: '',
                                        Number: v.Code.replace(/\D/g, ''),
                                        IntermentAppointmentId: appointmentId,
                                        ProjectCode: projectCode,
                                    });
                                });
                                AdditionalCustomerFeedbackQuestions.sort((a, b) => a.Number - b.Number);
                                this.AdditionalCustomerFeedbackQuestions = AdditionalCustomerFeedbackQuestions;
                            });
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
                        Id: 0,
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
                                        this.GetCustomerFeedbackByIntermentAppointmentIdList();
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
            this.GetCustomerFeedbackByIntermentAppointmentIdList();
            this.GetCustomerFeedbackQuestions();
        }
    });

})

