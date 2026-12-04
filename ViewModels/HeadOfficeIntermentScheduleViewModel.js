$(function () {

    var formData = new FormData();
    var model = new Vue({
        el: '#intermentScheduleModel',
        data: {
            APIURL: pscAPI,
            Projects: [],
            ProjectCodes: [],
            TitleHeader: 'Schedule An Interment',
            //ProjectCode: '-',
            ProjectCode: '',
            Today: '',
            CurrentMonth: moment().add(3, 'days').format('YYYY-MM-DD'),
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
                RepresentativeFirstName: '',
                RepresentativeMiddleName: '',
                RepresentativeLastName: '',
                RepRelationToOwner: '',
                RepMobileNumber: '',
                RepAddress: '',

            },
            ErrorModel: {
                DateMessage: '',
                TimeMessage: '',
                DeceasedNameMessage: '',
                DateOfBirthMessage: '',
                DateOfDeathMessage: '',
                IAcceptAndAgreeMessage: '',
                DateOfIntermentMessage: '',
                MarbleMessage: '',
                ContractMessage: '',
                DiscountIdMessage: '',
                Projects: '',
                SelectedTimeSlot: '',
                IntermentType: '',
                EpitaphText: '',
                MarbleCharacter: '',
                MarbleMessage: '',
                PartialPayment: '',
                MainIntermentBodyType: '',
                Rider: '',
                EnteredPANo: '',
                RepresentativeFirstName: '',
                RepresentativeMiddleName: '',
                RepresentativeLastName: '',
                RepRelationToOwner: '',
                RepMobileNumber: '',
                RepAddress: '',
                RepAuthLetter: '',
                RepOwnerId: '',
                RepId: '',
                IsStep1Valid: false,
                IsStep2Valid: false,
                IsStep3Valid: false,
                IsStep4Valid: false,
                IsStep4Valid: false,
            },
            HasAgreedToIntermentPolicy: false,
            IsSuccessful: false,
            ReferenceCode: '',
            AvailableTimes: [],
            Contracts: [],
            ContractList: [],
            ContractIdKey: '',
            IntermentDetails: [],
            SecondIntermentDetails: [],
            IntermentFees: [],
            SelectedFees: [],
            Epitaphs: [
                { Text: "Your memories will remain in our hearts", Value: "Your memories will remain in our hearts" },
                { Text: "Your light will shine forever", Value: "Your light will shine forever" },
                { Text: "Ours for awhile; God's forever", Value: "Ours for awhile; God's forever" },
                { Text: "The Lord have you in His divine keeping", Value: "The Lord have you in His divine keeping" },
            ],
            Inscription: [
                { Text: "In Loving Memory", Value: "In Loving Memory" },
                { Text: "Rest In Peace", Value: "Rest In Peace" },
                { Text: "Forever In Our Hearts", Value: "Forever In Our Hearts" },
                { Text: "With Love And Prayers", Value: "With Love And Prayers" },
            ],
            MarbleCharacters: [
                { Text: 'None', Value: 'epitaph-icon-transparent' },
                { Text: 'Cross', Value: 'cross' },
                { Text: 'Bible', Value: 'bible' },
                { Text: 'Flower', Value: 'flower' }
            ],
            TotalAmountServices: 0,
            FileAttachmentLabel: 'e.g PWD or Senior Citizen ID',
            ImagePreview: '/Content/Images/id-icon.png',
            HasImage: false,
            DiscountAmount: 0,
            Projects: [],
            Project: '-',
            CurrentStep: 1,
            CurrentProgress: 20,
            HasFirstInterment: false,
            HasSecondInterment: false,
            SelectedIntermentDetails: [],
            Province: '',
            Town: '',
            IsStep1Done: true,
            IsStep2Done: false,
            IsStep3Done: false,
            IsStep4Done: false,
            IsStep5Done: false,
            IntermentBookings: [],
            IntermentBookingName: '',
            IntermentBookingDate: '',
            IntermentBookingStart: '',
            IntermentBookingEnd: '',
            ContactUs: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                MobileNumber: '',
                EmailAddress: '',
                Message: '',
            },
            ContactUsErrorModel: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                MobileNumber: '',
                EmailAddress: '',
                Message: '',
            },
            TimeSlot: {
                Id: '',
                ProjectCode: '',
                StartTime: '',
                EndTime: '',
            },
            TimeSlot: [],
            SelectedDate: '',
            SelectedTimeSlot: '',
            IntermentType: '',
            HasFirstDeceased: false,
            IntermentAppointmentDetails: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetailsErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasSecondDeceased: false,
            IntermentAppointmentDetails2: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails2ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasThirdDeceased: false,
            IntermentAppointmentDetails3: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails3ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasFourthDeceased: false,
            IntermentAppointmentDetails4: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails4ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasFifthDeceased: false,
            IntermentAppointmentDetails5: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails5ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasSixthDeceased: false,
            IntermentAppointmentDetails6: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails6ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            BookingSummary: {
                Project: '',
                SelectedTimeSlot: '',
                IntermentType: '',
                IntermentBodyType: '',
                IntermentBodyType2: '',
            },
            DeceasedCount: 0,
            EnteredPANo: 'SLE-PA0007607 1',
            Customer: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                MobileNumber: '',
                EmailAddress: '',
                Street: '',
            },
            IsRepresentative: false,
            SelectedIntermentRequirement: [],
            RequirementExtension: '',
            IsRepresentativeRequirementComplete: false,
            HasStandardInterment: false,
            HasPremiumInterment: false,
            PickedDay: '',
            ReservationFee: [],
            LotBalance: [],
            AdditionalFees: [],
            VatRate: 0.12, // Assuming a VAT rate of 12%
            ScPwdDiscountRate: 0.20 // Assuming a 20% discount for SC/PWD
        },
        methods: {
            ProceedToNext: function () {
                $('.main-panel').animate({
                    scrollTop: 0
                }, 800);

                this.ValidateCurrentStep(this.CurrentStep);

                if (this.CurrentStep == 1 && this.IsStep1Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }

                if (this.CurrentStep == 2 && this.IsStep2Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }

                if (this.CurrentStep == 3 && this.IsStep3Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }

                if (this.CurrentStep == 4 && this.IsStep4Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }

                if (this.CurrentStep == 5 && this.IsStep5Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }

            },
            ProceedToPrevious: function () {
                $('.main-panel').animate({
                    scrollTop: 0
                }, 800);

                var PastStep = this.CurrentStep;
                this.CurrentStep = this.CurrentStep - 1;

                if (this.CurrentStep == 1) {
                    this.ResetStep();
                    this.IsStep1Done = true;
                }

                if (this.CurrentStep == 2) {
                    this.ResetStep();
                    this.IsStep2Done = true;
                }

                if (this.CurrentStep == 3) {
                    this.ResetStep();
                    this.IsStep3Done = true;
                }

                if (this.CurrentStep == 4) {
                    this.ResetStep();
                    this.IsStep4Done = true;
                }

                if (this.CurrentStep == 5) {
                    this.ResetStep();
                    this.IsStep5Done = true;
                }
            },
            ValidateCurrentStep: function (currentStep) {
                if (currentStep == 1) {
                    var validated = true;

                    if ($("#SelectedDate").val() == "") {
                        appNotifier.Show('error', 'Interment Appointment', "Please choose your preferred interment date");
                        validated = false;
                    }

                    if (this.IntermentType == "") {
                        this.ErrorModel.IntermentType = 'Interment service is required';
                        validated = false;
                    }
                    else {
                        this.ErrorModel.IntermentType = '';
                    }

                    if (this.SelectedTimeSlot == "") {
                        this.ErrorModel.SelectedTimeSlot = 'Time slot is required';
                        validated = false;
                    }
                    else {
                        this.ErrorModel.SelectedTimeSlot = '';
                    }

                    if (validated) {
                        this.ResetStep();
                        this.ResetStepValidation();
                        this.IsStep1Valid = true;
                        this.IsStep2Done = true;
                        this.CurrentStep = this.CurrentStep + 1;
                        this.TitleHeader = "Lot Owner Verification";
                        this.SetRepresentativeDropzone();
                    }
                    else {
                        appNotifier.Show('error', 'step 2 failed', ['Please check if all the fields inputted are valid before you proceed.']);
                    }
                }

                if (currentStep == 2) {
                    var validated2 = true;

                    if (this.Customer.FirstName == '' && this.Customer.MiddleName == '' && this.Customer.LastName == '') {
                        if (this.EnteredPANo == '') {
                            this.ErrorModel.EnteredPANo = 'Please enter a Purchase Agreement Number.';
                        }
                        appNotifier.Show('error', 'step 1 failed', ['Please validate a contract first.']);
                        var validated2 = false;
                    }
                    else {
                        this.GetIntermentFees(this.ProjectCode);
                        if (this.IsRepresentative) {
                            if (this.ContractDetails.RepresentativeFirstName == '') {
                                this.ErrorModel.RepresentativeFirstName = 'Please enter first name of representative';
                                validated2 = false;
                            }
                            else {
                                this.ErrorModel.RepresentativeFirstName = '';
                            }
                            if (this.ContractDetails.RepresentativeMiddleName == '') {
                                this.ErrorModel.RepresentativeMiddleName = 'Please enter middle name of representative';
                                validated2 = false;
                            }
                            else {
                                this.ErrorModel.RepresentativeMiddleName = '';
                            }
                            if (this.ContractDetails.RepresentativeLastName == '') {
                                this.ErrorModel.RepresentativeLastName = 'Please enter last name of representative';
                                validated2 = false;
                            }
                            else {
                                this.ErrorModel.RepresentativeLastName = '';
                            }

                            if (this.ContractDetails.RepRelationToOwner == '') {
                                this.ErrorModel.RepRelationToOwner = 'Please enter relation to lot owner';
                                validated2 = false;
                            }
                            else {
                                this.ErrorModel.RepRelationToOwner = '';
                            }

                            if (this.ContractDetails.RepMobileNumber == '') {
                                this.ErrorModel.RepMobileNumber = 'Please enter mobile number';
                                validated2 = false;
                            }
                            else {
                                this.ErrorModel.RepMobileNumber = '';
                            }

                            if (this.ContractDetails.RepAddress == '') {
                                this.ErrorModel.RepAddress = 'Please enter address';
                                validated2 = false;
                            }
                            else {
                                this.ErrorModel.RepAddress = '';
                            }

                            const requirement_authLetter = Dropzone.forElement("#requirement_authLetter");
                            const requirement_ownerId = Dropzone.forElement("#requirement_ownerId");
                            const requirement_repId = Dropzone.forElement("#requirement_repId");

                            if (requirement_authLetter && requirement_authLetter.files && requirement_authLetter.files.length > 0) {
                                this.ErrorModel.RepAuthLetter = '';
                            }
                            else {
                                this.ErrorModel.RepAuthLetter = 'Please upload authorization letter';
                                validated2 = false;
                            }

                            if (requirement_ownerId && requirement_ownerId.files && requirement_ownerId.files.length > 0) {
                                this.ErrorModel.RepOwnerId = '';
                            }
                            else {
                                this.ErrorModel.RepOwnerId = 'Please upload owner ID';
                                validated2 = false;
                            }

                            if (requirement_repId && requirement_repId.files && requirement_repId.files.length > 0) {
                                this.ErrorModel.RepId = '';
                            }
                            else {
                                this.ErrorModel.RepId = 'Please upload representative ID';
                                validated2 = false;
                            }
                        }
                    }


                    if (validated2) {
                        this.ResetStep();
                        this.ResetStepValidation();
                        this.IsStep2Valid = true;
                        this.IsStep3Done = true;
                        this.CurrentStep = this.CurrentStep + 1;
                        this.TitleHeader = "Deceased Details and Requirements";
                    }
                    else {
                        appNotifier.Show('error', 'step 1 failed', ['Please check if all the fields inputted are valid before you proceed.']);
                    }
                    formData.forEach((value, key) => {
                        console.log(key + ": " + value);
                    });
                }

                if (currentStep == 3) {
                    var validated3 = true;

                    if (this.ContractDetails.MainIntermentBodyType == "") {
                        this.ErrorModel.MainIntermentBodyType = 'Interment Body Type is required';
                        validated3 = false;
                    }
                    else {
                        this.ErrorModel.MainIntermentBodyType = '';
                    }

                    if (this.ContractDetails.MainIntermentBodyType == '1FR' || this.ContractDetails.MainIntermentBodyType == '1BR' || this.ContractDetails.MainIntermentBodyType == '1AR') {
                        if (this.ContractDetails.Rider == '') {
                            this.ErrorModel.Rider = 'Number of rider is required';
                            validated3 = false;
                        }
                    }
                    else {
                        this.ErrorModel.Rider = '';
                    }

                    //Deceased #1 Validation
                    if (this.IntermentAppointmentDetails.DeceasedFirstName == "") {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedFirstName = 'First name is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedFirstName = '';
                    }

                    if (this.IntermentAppointmentDetails.DeceasedMiddleName == "") {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedMiddleName = 'Middle name is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedMiddleName = '';
                    }

                    if (this.IntermentAppointmentDetails.DeceasedLastName == "") {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedLastName = 'Last name is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedLastName = '';
                    }

                    if (this.IntermentAppointmentDetails.DateOfBirth == "") {
                        this.IntermentAppointmentDetailsErrorModel.DateOfBirth = 'Date Of Birth is required';
                        validated3 = false;
                    }
                    else if (!moment(this.IntermentAppointmentDetails.DateOfBirth).isValid()) {
                        this.IntermentAppointmentDetailsErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DateOfBirth = '';
                    }

                    if (this.IntermentAppointmentDetails.DateOfDeath == "") {
                        this.IntermentAppointmentDetailsErrorModel.DateOfDeath = 'Date Of Death is required';
                        validated3 = false;
                    }
                    else if (!moment(this.IntermentAppointmentDetails.DateOfDeath).isValid()) {
                        this.IntermentAppointmentDetailsErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                        validated3 = false;
                    }
                    else if (new Date(this.IntermentAppointmentDetails.DateOfBirth) > new Date(this.IntermentAppointmentDetails.DateOfDeath)) {
                        this.IntermentAppointmentDetailsErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DateOfDeath = '';
                    }

                    if (this.IntermentAppointmentDetails.DateOfInterment == "") {
                        this.IntermentAppointmentDetailsErrorModel.DateOfInterment = 'Date Of Interment is required';
                        validated3 = false;
                    }
                    else if (!moment(this.IntermentAppointmentDetails.DateOfInterment).isValid()) {
                        this.IntermentAppointmentDetailsErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DateOfInterment = '';
                    }

                    if (this.IntermentAppointmentDetails.IntermentBodyType == "") {
                        this.IntermentAppointmentDetailsErrorModel.IntermentBodyType = 'Interment Body Type is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.IntermentBodyType = '';
                    }

                    if (this.IntermentAppointmentDetails.RelationToLotOwner == "") {
                        this.IntermentAppointmentDetailsErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.RelationToLotOwner = '';
                    }
                    if (this.IntermentAppointmentDetails.IsSeniorCitizen) {
                        if (this.IntermentAppointmentDetails.SeniorCitizenIdNumber == "") {
                            this.IntermentAppointmentDetailsErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetailsErrorModel.SeniorCitizenIdNumber = '';
                        }
                    }

                    //Deceased #2 Validation
                    if (this.HasSecondDeceased) {
                        if (this.IntermentAppointmentDetails2.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails2.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails2.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails2.DateOfBirth == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails2.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails2.DateOfDeath == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails2.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails2.DateOfBirth) > new Date(this.IntermentAppointmentDetails2.DateOfDeath)) {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails2.DateOfInterment == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails2.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails2.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails2ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails2.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails2ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails2.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails2.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails2ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails2ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }

                    //Deceased #3 Validation
                    if (this.HasThirdDeceased) {
                        if (this.IntermentAppointmentDetails3.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails3.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails3.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails3.DateOfBirth == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails3.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails3.DateOfDeath == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails3.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails3.DateOfBirth) > new Date(this.IntermentAppointmentDetails3.DateOfDeath)) {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails3.DateOfInterment == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails3.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails3.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails3ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails3.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails3ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails3.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails3.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails3ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails3ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }

                    //Deceased #4 Validation
                    if (this.HasFourthDeceased) {
                        if (this.IntermentAppointmentDetails4.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails4.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails4.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails4.DateOfBirth == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails4.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails4.DateOfDeath == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails4.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails4.DateOfBirth) > new Date(this.IntermentAppointmentDetails4.DateOfDeath)) {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails4.DateOfInterment == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails4.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails4.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails4ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails4.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails4ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails4.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails4.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails4ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails4ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }

                    //Deceased #5 Validation
                    if (this.HasFifthDeceased) {
                        if (this.IntermentAppointmentDetails5.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails5.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails5.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails5.DateOfBirth == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails5.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails5.DateOfDeath == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails5.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails5.DateOfBirth) > new Date(this.IntermentAppointmentDetails5.DateOfDeath)) {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails5.DateOfInterment == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails5.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails5.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails5ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails5.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails5ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails5.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails5.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails5ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails5ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }


                    //Deceased #6 Validation
                    if (this.HasSixthDeceased) {
                        if (this.IntermentAppointmentDetails6.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails6.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails6.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails6.DateOfBirth == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails6.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails6.DateOfDeath == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails6.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails6.DateOfBirth) > new Date(this.IntermentAppointmentDetails6.DateOfDeath)) {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails6.DateOfInterment == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails6.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails6.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails6ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails6.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails6ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails6.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails6.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails6ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails6ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }

                    //Marble Details
                    if (this.ContractDetails.EpitaphText == "") {
                        this.ErrorModel.EpitaphText = 'Epitaph is required';
                        validated3 = false;
                    }
                    else {
                        this.ErrorModel.EpitaphText = '';
                    }
                    if (this.ContractDetails.MarbleCharacter == "") {
                        this.ErrorModel.MarbleCharacter = 'Character is required';
                        validated3 = false;
                    }
                    else {
                        this.ErrorModel.MarbleCharacter = '';
                    }
                    if (this.ContractDetails.MarbleMessage == "") {
                        this.ErrorModel.MarbleMessage = 'Message is required';
                        validated3 = false;
                    }
                    else {
                        this.ErrorModel.MarbleMessage = '';
                    }

                    if (validated3) {
                        this.ResetStep();
                        this.ResetStepValidation();
                        this.IsStep3Valid = true;
                        this.IsStep4Done = true;
                        this.CurrentStep = this.CurrentStep + 1;
                        this.CurrentProgress = 80;
                    }
                    else {
                        appNotifier.Show('error', 'step 3 failed', ['Please check if all the fields inputted are valid.']);
                    }
                }

                if (currentStep == 4) {
                    var validated4 = true;

                    if (this.ContractDetails.IsPartialPayment) {
                        if (this.ContractDetails.PartialPayment == "") {
                            this.ErrorModel.PartialPayment = 'Partial Payment amount is required';
                            validated4 = false;
                        }
                        else if (this.ContractDetails.PartialPayment <= 0) {
                            this.ErrorModel.PartialPayment = 'Partial Payment amount cannot be less than or equal to zero.';
                            validated4 = false;
                        }
                        else {
                            this.ErrorModel.PartialPayment = '';
                        }
                    }

                    if (validated4) {
                        this.ResetStep();
                        this.ResetStepValidation();
                        this.IsStep4Valid = true;
                        this.IsStep5Done = true;
                        this.CurrentStep = this.CurrentStep + 1;
                        this.CurrentProgress = 100;
                    }
                    else {
                        appNotifier.Show('error', 'step 4 failed', ['Please check if all the fields inputted are valid.']);
                    }
                }

            },
            Save: function (paymentFrom) {
                if (this.ContractDetails.IsPartialPayment && parseFloat(this.ContractDetails.PartialPayment) < 5000) {
                    appNotifier.Show('error', 'Appointment Creation Failed', ['Your partial payment must be greater than or equal ₱5,000']);
                }
                else {
                    var contractDetails = this.ContractDetails;

                    formData.delete('intermentData');
                    formData.delete('intermentDetails');
                    formData.delete('intermentDetails2');
                    formData.delete('intermentDetails3');
                    formData.delete('intermentDetails4');
                    formData.delete('intermentDetails5');
                    formData.delete('intermentDetails6');
                    formData.delete('intermentFees');

                    var param = {
                        ContractId: contractDetails.ContractId,
                        ContractKey: contractDetails.ContractKey,
                        PANo: contractDetails.PANo,
                        LotDescription: contractDetails.Lot,
                        DeceasedFirstName: contractDetails.DeceasedFirstName,
                        DeceasedMiddleName: contractDetails.DeceasedMiddleName,
                        DeceasedLastName: contractDetails.DeceasedLastName,
                        DateOfBirth: $('#dateOfBirth').val(),
                        DateOfDeath: $('#dateOfDeath').val(),
                        DateOfInterment: $('#SelectedDate').val(),
                        Note: contractDetails.Note,
                        Gender: contractDetails.Gender,
                        DateOfInterment: $("#SelectedDate").val(),
                        TimeSlotId: this.SelectedTimeSlot,
                        IntermentType: this.IntermentType,
                        IsSeniorCitizen: true,
                        ProjectDescription: contractDetails.ProjectDescription,
                        Balance: contractDetails.Balance,
                        MarbleCharacter: contractDetails.MarbleCharacter,
                        MarbleMessage: contractDetails.MarbleMessage,
                        AuthorizedPerson: contractDetails.AuthorizedPerson,
                        FuneralHomeName: contractDetails.FuneralHomeName,
                        FuneralHomeAddress: contractDetails.FuneralHomeAddress,
                        FuneralContactNo: contractDetails.FuneralContactNo,
                        EpitaphText: contractDetails.EpitaphText,
                        AuthorizedPerson: contractDetails.AuthorizedPerson,
                        ProjectCode: contractDetails.Project,
                        IsOnlinePayment: false,
                        HasSecondDeceased: this.HasSecondDeceased,
                        HasThirdDeceased: this.HasThirdDeceased,
                        HasFourthDeceased: this.HasFourthDeceased,
                        HasFifthDeceased: this.HasFifthDeceased,
                        HasSixthDeceased: this.HasSixthDeceased,
                        HasFirstInterment: this.HasFirstInterment,
                        HasSecondInterment: this.HasSecondInterment,
                        DateOfAppointment: $("#SelectedDate").val(),
                        TimeOfAppointment: contractDetails.TimeOfAppointment,
                        EndTimeOfAppointment: contractDetails.EndTimeOfAppointment,
                        IntermentBodyType: contractDetails.SelectedBodyType,
                        IsPartialPayment: contractDetails.IsPartialPayment,
                        PartialPaymentAmount: contractDetails.PartialPayment,
                        AmountToBePaid: this.TotalAmountServices,
                        FinalAmountToBePaid: this.TotalAmountServices,
                        TypeOfDay: contractDetails.TypeOfDay,
                        IsRepresentative: this.IsRepresentative,
                        RepresentativeFirstName: this.ContractDetails.RepresentativeFirstName,
                        RepresentativeMiddleName: this.ContractDetails.RepresentativeMiddleName,
                        RepresentativeLastName: this.ContractDetails.RepresentativeLastName,
                        RepRelationToOwner: this.ContractDetails.RepRelationToOwner,
                        RepMobileNumber: this.ContractDetails.RepMobileNumber,
                        RepAddress: this.ContractDetails.RepAddress,
                        PaymentTransactionId: null,
                        //IntermentBookingDate = $("#SelectedDate").val(),
                    };
                    formData.append('intermentData', JSON.stringify(param));
                    formData.append('intermentDetails', JSON.stringify(this.IntermentAppointmentDetails));
                    formData.append('intermentDetails2', JSON.stringify(this.IntermentAppointmentDetails2));
                    formData.append('intermentDetails3', JSON.stringify(this.IntermentAppointmentDetails3));
                    formData.append('intermentDetails4', JSON.stringify(this.IntermentAppointmentDetails4));
                    formData.append('intermentDetails5', JSON.stringify(this.IntermentAppointmentDetails5));
                    formData.append('intermentDetails6', JSON.stringify(this.IntermentAppointmentDetails6));
                    formData.append('intermentFees', JSON.stringify(this.SelectedFees));

                    axios.post('../../api/Administration/CreateIntermentAppointmentNew', formData)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {
                                if (response.data.IsSuccessful) {
                                    formData.delete('intermentRequirementRepresentativeFile');
                                    Swal.fire({
                                        title: 'Success!',
                                        text: 'Interment Booking was successfully created.',
                                        icon: 'success',
                                        confirmButtonText: 'DONE',
                                        allowOutsideClick: false, // Disable clicking outside to close
                                        backdrop: true // Show backdrop
                                    }).then((result) => {
                                        if (result.isConfirmed) {
                                            $('#loading-wrapper').fadeIn();
                                            window.location.replace("/HeadOffice/Interment/Schedule");
                                        }
                                    });
                                }
                                else {
                                    appNotifier.Show('error', 'Appointment Creation Failed', response.data.Messages);
                                }
                            }
                        });
                }
            },
            ChangeEpitaphImage: function () {
                var selected = this.ContractDetails.MarbleCharacter;
                this.ContractDetails.EpitaphImageURL = '/Content/Images/' + selected + '.png';
            },
            ChangeEpitaphText: function () {
                var selected = this.ContractDetails.EpitaphText;
                var data = Enumerable.From(this.Epitaphs).First(function (x) {
                    return x.Value == selected;
                });
                this.ContractDetails.MarbleEpitaph = data.Text;
            },
            ChangeInscription: function () {
                var selected = this.ContractDetails.MarbleMessage;
                var data = Enumerable.From(this.Inscription).First(function (x) {
                    return x.Value == selected;
                });
                this.ContractDetails.MarbleMessage = data.Text;
            },
            GetMainIntermentBodyType: function () {
                if (this.ContractDetails.MainIntermentBodyType == "1F") {
                    this.HasFirstDeceased = true;
                    this.HasSecondDeceased = false;
                    this.HasThirdDeceased = false;
                    this.HasFourthDeceased = false;
                    this.HasFifthDeceased = false;
                    this.HasSixthDeceased = false;
                    this.IntermentAppointmentDetails.IntermentBodyType = "F";
                    this.ContractDetails.SelectedBodyType = "F";
                }
                else if (this.ContractDetails.MainIntermentBodyType == "1B") {
                    this.HasFirstDeceased = true;
                    this.HasSecondDeceased = false;
                    this.HasThirdDeceased = false;
                    this.HasFourthDeceased = false;
                    this.HasFifthDeceased = false;
                    this.HasSixthDeceased = false;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "B";
                }
                else if (this.ContractDetails.MainIntermentBodyType == "1A") {
                    this.HasFirstDeceased = true;
                    this.HasSecondDeceased = false;
                    this.HasThirdDeceased = false;
                    this.HasFourthDeceased = false;
                    this.HasFifthDeceased = false;
                    this.HasSixthDeceased = false;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "A";
                }

                if (this.ContractDetails.MainIntermentBodyType == "1FR") {
                    this.IntermentAppointmentDetails.IntermentBodyType = "F";
                }
                else if (this.ContractDetails.MainIntermentBodyType == "1BR") {
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                }
                else if (this.ContractDetails.MainIntermentBodyType == "1AR") {
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                }
            },
            GetIntermentBodyType: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType = IntermentBodyType;
            },
            GetIntermentBodyType2: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails2.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },
            GetIntermentBodyType3: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails3.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },
            GetIntermentBodyType4: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails4.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },

            GetIntermentBodyType5: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails5.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },

            GetIntermentBodyType6: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails6.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },

            GetTotalDeceased: function () {
                var bodyType = this.ContractDetails.MainIntermentBodyType;
                var rider = this.ContractDetails.Rider;

                this.HasFirstDeceased = true;
                this.HasSecondDeceased = false;
                this.HasThirdDeceased = false;
                this.HasFourthDeceased = false;
                this.HasFifthDeceased = false;
                this.HasSixthDeceased = false;


                if (bodyType == "1FR" && rider == "1") {
                    this.HasSecondDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "F";
                    this.ContractDetails.SelectedBodyType = "FB";
                }
                else if (bodyType == "1FR" && rider == "2") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "F";
                    this.ContractDetails.SelectedBodyType = "FBB";
                }

                if (bodyType == "1BR" && rider == "1") {
                    this.HasSecondDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BB";
                }
                else if (bodyType == "1BR" && rider == "2") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BBB";
                }
                else if (bodyType == "1BR" && rider == "3") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BBB";
                }
                else if (bodyType == "1BR" && rider == "4") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.HasFifthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BBB";
                }
                else if (bodyType == "1BR" && rider == "5") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.HasFifthDeceased = true;
                    this.HasSixthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BBB";
                }

                if (bodyType == "1AR" && rider == "1") {
                    this.HasSecondDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "AB";
                }
                else if (bodyType == "1AR" && rider == "2") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "ABB";
                }
                else if (bodyType == "1AR" && rider == "3") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "ABB";
                }
                else if (bodyType == "1AR" && rider == "4") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.HasFifthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "ABB";
                }
                else if (bodyType == "1AR" && rider == "5") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.HasFifthDeceased = true;
                    this.HasSixthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "ABB";
                }

            },
            SetRepresentativeDropzone: function () {
                Dropzone.autoDiscover = false;

                const requirement_authLetterElement = document.getElementById("requirement_authLetter");
                const requirement_ownerIdElement = document.getElementById("requirement_ownerId");
                const requirement_repIdElement = document.getElementById("requirement_repId");

                // If Dropzone is already initialized, destroy it
                if (Dropzone.instances.length > 0) {
                    Dropzone.instances.forEach((dz) => {
                        if (dz.element === requirement_ownerIdElement) {
                            dz.destroy();
                        }
                    });
                    Dropzone.instances.forEach((dz) => {
                        if (dz.element === requirement_authLetterElement) {
                            dz.destroy();
                        }
                    });
                    Dropzone.instances.forEach((dz) => {
                        if (dz.element === requirement_repIdElement) {
                            dz.destroy();
                        }
                    });
                }


                const requirement_authLetter = new Dropzone("#requirement_authLetter", {
                    paramName: "file", // The name that will be used to transfer the file
                    maxFiles: 1,
                    maxFilesize: 10, // MB
                    addRemoveLinks: true,
                    acceptedFiles: ".jpeg,.jpg,.png,.gif,.pdf", // Accepted file types
                    init: function () {
                        this.on("success", function (file, response) {
                            appNotifier.Show('success', 'Interment Requirements', ['File uploaded successfully.']);
                            $('#SubmitReq').prop('disabled', false);
                        });
                        this.on("error", function (file, errorMessage) {
                            appNotifier.Show('error', 'Interment Requirements', errorMessage);
                        });
                        this.on("addedfile", function (file) {
                            if (this.files.length > 1) {
                                // Remove the newly added file
                                this.removeFile(file);
                                appNotifier.Show('error', 'Interment Requirements', ['You can only upload one file.']);
                            }
                            else {
                                formData.delete('requirement_authLetter');
                                formData.append('requirement_authLetter', file);
                            }
                        });
                        this.on("removedfile", function (file) {
                            formData.delete('requirement_authLetter');
                            if (this.files.length == 1) {
                                $('#SubmitReq').prop('disabled', false);
                            }
                            else {
                                $('#SubmitReq').prop('disabled', true);
                            }
                        });
                        //this.on("complete", function (file) {
                        //    // Optionally remove the file preview after upload
                        //    this.removeFile(file);
                        //});
                    },
                });


                const requirement_ownerId = new Dropzone("#requirement_ownerId", {
                    paramName: "file", // The name that will be used to transfer the file
                    maxFiles: 1,
                    maxFilesize: 10, // MB
                    addRemoveLinks: true,
                    acceptedFiles: ".jpeg,.jpg,.png,.gif,.pdf", // Accepted file types
                    init: function () {
                        this.on("success", function (file, response) {
                            appNotifier.Show('success', 'Interment Requirements', ['File uploaded successfully.']);
                            $('#SubmitReq').prop('disabled', false);
                        });
                        this.on("error", function (file, errorMessage) {
                            appNotifier.Show('error', 'Interment Requirements', errorMessage);
                        });
                        this.on("addedfile", function (file) {
                            if (this.files.length > 1) {
                                // Remove the newly added file
                                this.removeFile(file);
                                appNotifier.Show('error', 'Interment Requirements', ['You can only upload one file.']);
                            }
                            else {
                                formData.delete('requirement_ownerId');
                                formData.append('requirement_ownerId', file);
                            }
                        });
                        this.on("removedfile", function (file) {
                            formData.delete('requirement_ownerId');
                            if (this.files.length == 1) {
                                $('#SubmitReq').prop('disabled', false);
                            }
                            else {
                                $('#SubmitReq').prop('disabled', true);
                            }
                        });
                        //this.on("complete", function (file) {
                        //    // Optionally remove the file preview after upload
                        //    this.removeFile(file);
                        //});
                    },
                });


                const requirement_repId = new Dropzone("#requirement_repId", {
                    paramName: "file", // The name that will be used to transfer the file
                    maxFiles: 1,
                    maxFilesize: 10, // MB
                    addRemoveLinks: true,
                    acceptedFiles: ".jpeg,.jpg,.png,.gif,.pdf", // Accepted file types
                    init: function () {
                        this.on("success", function (file, response) {
                            appNotifier.Show('success', 'Interment Requirements', ['File uploaded successfully.']);
                            $('#SubmitReq').prop('disabled', false);
                        });
                        this.on("error", function (file, errorMessage) {
                            appNotifier.Show('error', 'Interment Requirements', errorMessage);
                        });
                        this.on("addedfile", function (file) {
                            if (this.files.length > 1) {
                                // Remove the newly added file
                                this.removeFile(file);
                                appNotifier.Show('error', 'Interment Requirements', ['You can only upload one file.']);
                            }
                            else {
                                formData.delete('requirement_repId');
                                formData.append('requirement_repId', file);
                            }
                        });
                        this.on("removedfile", function (file) {
                            formData.delete('requirement_repId');
                            if (this.files.length == 1) {
                                $('#SubmitReq').prop('disabled', false);
                            }
                            else {
                                $('#SubmitReq').prop('disabled', true);
                            }
                        });
                        //this.on("complete", function (file) {
                        //    // Optionally remove the file preview after upload
                        //    this.removeFile(file);
                        //});
                    },
                });
            },
            UploadRequirement: function () {
                formData.delete('intermentRequirement');

                var param = {
                    Id: this.RequirementId,
                    Requirements: this.RequirementCode,
                    RequirementsName: this.RequirementName,
                };

                formData.append('intermentRequirement', JSON.stringify(param));

                axios.post('../../api/Transaction/UploadIntermentRequirement', formData)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (response.data.IsSuccessful) {
                                appNotifier.Show('success', 'Interment Requirements', this.RequirementName + ' is successfully submitted.');
                                this.GetAppointmentDetails(this.SelectedAppointmentId);
                                formData.delete('intermentRequirementRepresentativeFile');
                                $('#uploadRequirementsModal').modal('hide')
                                $('#intermentRequirementsModal').modal('show')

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

                                const myDropzone = new Dropzone("#my-dropzone", { url: "/API/transaction/UploadIntermentRequirement", autoProcessQueue: false, });
                                myDropzone.removeAllFiles(true);
                            }
                            else {
                                appNotifier.Show('error', 'Interment Requirements', response.data.Messages);
                            }
                        }
                    });
            },
            ResetStep: function () {
                this.IsStep1Done = false;
                this.IsStep2Done = false;
                this.IsStep3Done = false;
                this.IsStep4Done = false;
                this.IsStep5Done = false;
            },
            ResetStepValidation: function () {
                this.IsStep1Valid = false;
                this.IsStep2Valid = false;
                this.IsStep3Valid = false;
                this.IsStep4Valid = false;
                this.IsStep5Valid = false;
            },
            GetIntermentFees: function (pc) {

                this.IntermentFees = [];
                this.AdditionalFees = [];
                this.ReservationFee = [];
                this.LotBalance = [];
                var finalIntermentFee = 0;

                this.ReservationFee.push({
                    NameOfFee: 'Reservation Fee',
                    Amount: 5000,
                    DisplayOrder: 1,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                //Total Lot Fees
                this.LotBalance.push({
                    NameOfFee: 'Outstanding Balance On Lot',
                    Amount: this.ContractDetails.Balance,
                    DisplayOrder: 2,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                this.LotBalance.push({
                    NameOfFee: 'Less: Discounts(Full payments, PDC, etc.)',
                    Amount: 0,
                    DisplayOrder: 3,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                //Total Interment Fees
                var TypeOfTheDay;

                const date = new Date($('#DateOfInterment').val());
                const day = date.getDay();

                if (day === 0 || day === 6) {
                    TypeOfTheDay = "Weekend";
                } else {
                    TypeOfTheDay = "Weekday";
                }

                if (TypeOfTheDay === 'Weekday') {
                    this.IntermentFees.push({
                        NameOfFee: 'Gross Interment Fee (Weekdays)',
                        Amount: 31000,
                        DisplayOrder: 4,
                        IsAvailed: true,
                        IsDisabled: false,
                    });
                }
                else {
                    this.IntermentFees.push({
                        NameOfFee: 'Gross Interment Fee (Weekends)',
                        Amount: 36000,
                        DisplayOrder: 4,
                        IsAvailed: true,
                        IsDisabled: false,
                    });
                }

                this.IntermentFees.push({
                    NameOfFee: 'Less: Deductions, if any reserved niche',
                    Amount: 1000,
                    DisplayOrder: 5,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                this.IntermentFees.push({
                    NameOfFee: 'Less: Discretionary discount',
                    Amount: 2000,
                    DisplayOrder: 7,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                const reservationFee = this.ReservationFee;
                const lotBalance = this.LotBalance;
                const fees = this.IntermentFees;

                //Net After Deduction 
                var deductionNet = fees[0].Amount - fees[1].Amount;

                this.AdditionalFees.push({
                    NameOfFee: 'Net After Deduction',
                    Amount: deductionNet,
                    DisplayOrder: 6,
                    IsAvailed: true,
                    IsDisabled: true,
                });

                //Net after Discretionary Discount 
                var discretionaryDiscountNet = deductionNet - fees[2].Amount;

                this.AdditionalFees.push({
                    NameOfFee: 'Net After Discretionary Discount',
                    Amount: discretionaryDiscountNet,
                    DisplayOrder: 8,
                    IsAvailed: true,
                    IsDisabled: true,
                });

                finalIntermentFee = discretionaryDiscountNet;
                //If Deceased Is Senior Citizen or PWD
                if (this.IntermentAppointmentDetails.IsSeniorCitizen) {
                    finalIntermentFee = 0;

                    //Calculate Vat
                    var vatAmount = discretionaryDiscountNet * this.VatRate;

                    this.AdditionalFees.push({
                        NameOfFee: 'Less: VAT',
                        Amount: vatAmount,
                        DisplayOrder: 9,
                        IsAvailed: true,
                        IsDisabled: false,
                    });

                    //Net Of Vat
                    var vatNet = discretionaryDiscountNet - vatAmount;

                    this.AdditionalFees.push({
                        NameOfFee: 'Interment fee, net of VAT',
                        Amount: vatNet,
                        DisplayOrder: 10,
                        IsAvailed: true,
                        IsDisabled: true,
                    });

                    //Calculate SC/PWD Discount
                    var scPwdDiscountAmount = vatNet * this.ScPwdDiscountRate;

                    this.AdditionalFees.push({
                        NameOfFee: 'Less: SC/PWD discount',
                        Amount: scPwdDiscountAmount,
                        DisplayOrder: 11,
                        IsAvailed: true,
                        IsDisabled: false,
                    });

                    //Calculate Net Of Interment
                    var intermentFeeNet = vatNet - scPwdDiscountAmount;

                    this.AdditionalFees.push({
                        NameOfFee: 'Net Interment Fee',
                        Amount: intermentFeeNet,
                        DisplayOrder: 12,
                        IsAvailed: true,
                        IsDisabled: false,
                    });

                    finalIntermentFee = intermentFeeNet;
                }

                this.TotalAmountServices = finalIntermentFee + reservationFee[0].Amount + (lotBalance[0].Amount + lotBalance[1].Amount);

                var initalIntermentFees = this.IntermentFees;

                //Addtional Discount Fees
                this.IntermentFees = this.IntermentFees.concat(this.AdditionalFees);
                this.IntermentFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder)

                //Push to selectedfees
                this.SelectedFees = this.ReservationFee.concat(this.LotBalance, initalIntermentFees);
                this.SelectedFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder);

            },
            ValidateContract: function () {
                if (this.EnteredPANo == "") {
                    this.ErrorModel.EnteredPANo = 'Please enter a Purchase Agreement Number.';
                    appNotifier.Show('error', 'step 2 failed', ['Please check if all the fields inputted are valid.']);
                }
                else {
                    this.ErrorModel.EnteredPANo = '';
                    axios.get(this.APIURL + '/api/reference/GetProspectByPaCode?paNo=' + this.EnteredPANo + '&projectCode=' + this.ProjectCode)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {
                                var item = response.data;
                                this.Customer.FirstName = item.FirstName;
                                this.Customer.MiddleName = item.MiddleName;
                                this.Customer.LastName = item.Surname;
                                this.Customer.MobileNumber = item.MobileNumber;
                                this.Customer.EmailAddress = item.EmailAddress;
                                this.Customer.Street = item.Street;
                                this.GetCustomerAccounts(response.data.EmailAddress, response.data.MobileNumber);
                            }
                            else {
                                this.Customer.FirstName = '';
                                this.Customer.MiddleName = '';
                                this.Customer.LastName = '';
                                this.Customer.MobileNumber = '';
                                this.Customer.EmailAddress = '';
                                this.Customer.Street = '';
                                appNotifier.Show('error', 'step 2 failed', ['No contract found on the database.']);
                            }
                        });
                }
            },
            ViewIntermentInfo: function (intermentIndex, placing) {
                if (placing == "FIRST") {
                    this.SelectedIntermentDetails = this.IntermentDetails[intermentIndex];
                }
                else {
                    this.SelectedIntermentDetails = this.SecondIntermentDetails[intermentIndex];
                }
            },
            GetCustomerAccounts: function (userEmail, userMobile) {
                var projectCode = this.ProjectCode;

                var param = {
                    EmailAddress: userEmail,
                    ProjectCodes: projectCode,
                    MobileNo: userMobile,

                };

                axios.post(this.APIURL + 'api/Reference/GetCustomerAccounts', param)
                    .then(response => {
                        var data = Enumerable.From(response.data).Where(function (x) {
                            var contractDate = moment(x.ContractDate);
                            return moment().diff(moment(contractDate), 'days') > daysRestriction;
                        }).ToArray();

                        this.Contracts = data;
                        var mapItem = $.map(data, function (item) {
                            return result = {
                                Text: item.PurchaseAgreementNumber,
                                Value: item.PurchaseAgreementNumber
                            };
                        });

                        if (mapItem.length > 0) {
                            mapItem.unshift({ Text: 'Choose', Value: '' });
                            this.ContractList = mapItem;
                        }
                        else if (mapItem.length == 0) {
                            mapItem.unshift({ Text: 'No contract found on this site', Value: '' });
                            this.ContractList = mapItem;
                        }
                        else {
                            this.ContractList = [];
                        }
                        this.GetAccountDetail();
                    });
            },
            GetAccountDetail: function () {
                var pa = this.EnteredPANo;
                var details = this.ContractDetails;

                if (app.notNullOrUndefined(pa) && app.stringNotNullorEmpty(pa)) {
                    var contract = Enumerable.From(this.Contracts)
                        .First(function (x) {
                            return x.PurchaseAgreementNumber == pa;
                        });

                    var currentProject = details.Project;

                    details.PANo = contract.PurchaseAgreementNumber;
                    details.Lot = contract.LotDescription;
                    details.Project = contract.ProjectCode;
                    details.ProjectDescription = contract.SiteLocation;
                    details.BalanceFormatted = contract.BalanceFormatted;
                    details.Balance = contract.Balance;

                    if (details.Balance <= 0) {
                        details.PaymentStatus = "Fully Paid";
                        details.BalanceFormatted = 0.00;
                        details.Balance = 0;
                    }

                } else {
                    details.PANo = '';
                    details.Lot = '';
                    details.Project = '';
                    details.ProjectDescription = '';
                    details.BalanceFormatted = '';
                    details.Balance = 0;
                    details.PaymentStatus = "Unpaid";

                    this.IntermentFees = [];
                }

                this.GetIntermentInfo();
            },
            GetIntermentInfo: function () {
                var pc = this.Project;
                axios.get(this.APIURL + '/api/Reference/GetContractByPaNoProject?paNumber=' + this.EnteredPANo + '&projectCode=' + this.ProjectCode)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.ContractIdKey = response.data.ComposedId.toUpperCase();
                            this.ContractDetails.ContractId = this.ContractIdKey.split("_").shift();
                            this.ContractDetails.ContractKey = this.ContractIdKey.split("_").pop();
                            console.log(this.APIURL + '/api/Reference/GetIntermentsByContractProj?ContractIdKey=' + this.ContractIdKey + '&ProjectCode=' + this.ProjectCode);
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
                                                NameOfDeceased: v.NameOfDeceased,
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
                                                NameOfDeceased: v.NameOfDeceased,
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
            SendInquiry: function () {
                var IsValid = true;

                if (!app.stringNotNullorEmpty(this.ContactUs.FirstName)) {
                    this.ContactUsErrorModel.FirstName = 'First name field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.FirstName = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.MiddleName)) {
                    this.ContactUsErrorModel.MiddleName = 'Middle name field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.MiddleName = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.LastName)) {
                    this.ContactUsErrorModel.LastName = 'Last name field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.LastName = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.MobileNumber)) {
                    this.ContactUsErrorModel.MobileNumber = 'Mobile number field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.MobileNumber = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.EmailAddress)) {
                    this.ContactUsErrorModel.EmailAddress = 'Email address field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.EmailAddress = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.Message)) {
                    this.ContactUsErrorModel.Message = 'Message field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.Message = '';
                }


                if (IsValid) {

                    var param = {
                        Project: this.Project,
                        PurchaseAgreementNumber: this.ContractDetails.PANo,
                        HasCustomerPortal: true,
                        Username: '',
                        Name: this.ContactUs.FirstName + " " + this.ContactUs.MiddleName + " " + this.ContactUs.LastName,
                        Email: this.ContactUs.EmailAddress,
                        ContactNo: this.ContactUs.MobileNumber,
                        Message: this.ContactUs.Message,
                    }

                    axios.post('../../api/Transaction/SendInquiry', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                alert('success')
                            }
                            else {
                                this.ClearValues();
                            }
                        });
                }
            },
            PushSelectedFees: function () {
                var selectedFees = [];
                $.each(this.IntermentFees, function (i, v) {
                    if (v.IsAvailed) {
                        selectedFees.push({
                            IntermentSetupId: v.Id,
                            IntermentSetupKey: v.Key,
                            NameOfFee: v.NameOfFee,
                            Amount: v.Amount,
                            DisplayOrder: v.DisplayOrder,
                            IsAvailed: true,
                            IsDisabled: true,
                        });
                    }
                });
                this.SelectedFees = selectedFees;
                this.SelectedFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder);
            },
            CheckTypeOfTheDay: function (selectedDate) {
                const date = new Date(selectedDate);
                const day = date.getDay();
                if (day === 0 || day === 6) {
                    this.ContractDetails.TypeOfDay = "Weekend"
                } else {
                    this.ContractDetails.TypeOfDay = "Weekday"
                }
            },
            ComputeTotalServices: function (index) {
                var result = 0;

                $.each(this.IntermentFees, function (i, v) {
                    if (v.IsAvailed) {
                        result += v.Amount;
                    }
                });

                this.TotalAmountServices = result;
                this.PushSelectedFees();
            },
            GetSelectedDate: function (date) {
                this.SelectedDate = date;
            },
            GetSelectedTime: function (Id) {
                var time = Id;
                var startTime;
                var endTime;
                $.each(this.TimeSlot, function (i, v) {
                    if (v.Id == time) {
                        time = moment(v.StartTime, 'HH:mm').format('h:mm a') + " - " + moment(v.EndTime, 'HH:mm').format('h:mm a');
                        startTime = v.StartTime;
                        endTime = v.EndTime;
                        return false;
                    }
                });

                this.BookingSummary.SelectedTimeSlot = time;
                this.ContractDetails.TimeOfAppointment = startTime;
                this.ContractDetails.EndTimeOfAppointment = endTime;
            },
            GetIntermentType: function () {
                if (this.IntermentType == "STANDARD_INTERMENT") {
                    this.BookingSummary.IntermentType = "Standard Interment";
                }
                else if (this.IntermentType == "PREMIUM_INTERMENT") {
                    this.BookingSummary.IntermentType = "Premium Interment";
                }
            },
            CloseIntermentScheduleContainer: function () {
                $('#intermentScheduleContainer').removeClass('active');
            },
            GetIntermentTimeSlot: function () {
                var dayId = 0;
                axios.get('../../api/Transaction/GetIntermentScehduleListByProjectDaysAvailability?projectCode=' + this.ProjectCode + '&daysId=' + dayId + '&days=' + this.PickedDay + '&selectedDate=' + $("#SelectedDate").val())
                    .then(response => {
                        this.SelectedDate = moment($("#SelectedDate").val()).format('LL');
                        this.SelectedTimeSlot = "";

                        this.IntermentAppointmentDetails.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails2.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails3.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails4.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails5.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails6.DateOfInterment = moment($("#SelectedDate").val()).format('L');

                        if (app.notNullOrUndefined(response.data)) {
                            var timeSlot = [];
                            $.each(response.data, function (i, v) {
                                timeSlot.push({
                                    Id: v.Id,
                                    ProjectCode: v.ProjectCode,
                                    Day: v.Day,
                                    StartTime: v.StartTime,
                                    EndTime: v.EndTime,
                                    IsAvailable: v.IsAvailable,
                                    TimeStart: v.StartTime.substring(0, 2),
                                });
                            });

                            timeSlot.sort((a, b) => a.TimeStart - b.TimeStart);
                            this.TimeSlot = timeSlot
                        }
                    });
            },
            GetProjectCodes: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        this.ProjectCode = response.data.Projects[35];
                        this.ProjectCodes = mapItemProjects;
                        this.GetAppointmentByProjectCode();
                        this.CheckIntermentService();


                        var proj = this.ProjectCode;
                        $.each(this.Projects, function (i, v) {
                            if (v.Code == proj) {
                                proj = v.Description;
                                return false;
                            }
                        });

                        this.BookingSummary.Project = proj;
                    });
            },
            GetProjects: function () {
                axios.get(pscAPI + 'api/Reference/GetProjectsForMasterFile')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.Code
                            };
                        });

                        this.Projects = projects;
                    });
            },
            ChangeProject: function () {
                var proj = this.ProjectCode;
                $.each(this.Projects, function (i, v) {
                    if (v.Code == proj) {
                        proj = v.Description;
                        return false;
                    }
                });

                this.BookingSummary.Project = proj;
                this.GetAppointmentByProjectCode();
            },
            GetAppointmentByProjectCode: function () {
                var selectedDate = moment(this.CurrentMonth).format('L');
                axios.get('../../api/Transaction/GetAppointmentByProjectCodeMonth?projectCode=' + this.ProjectCode + '&currentMonth=' + selectedDate)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var bookings = [];
                            $.each(response.data, function (i, v) {
                                //Start Time
                                const startDate = moment(v.DateOfInterment, "YYYY-MM-DD HH:mm:ss");
                                const startTime = moment(v.TimeOfAppointment, "h:mm A");

                                const startCombinedDateTime = moment(startDate).set({
                                    hour: moment(startTime, 'h:mma').hour(),
                                    minute: moment(startTime, 'h:mma').minute()
                                });

                                //End Time
                                const endDate = moment(v.DateOfInterment, "YYYY-MM-DD HH:mm:ss");
                                const endTime = moment(v.EndTimeOfAppointment, "h:mm A");

                                const endCombinedDateTime = moment(endDate).set({
                                    hour: moment(endTime, 'h:mma').hour(),
                                    minute: moment(endTime, 'h:mma').minute()
                                });

                                bookings.push({
                                    id: v.Id,
                                    title: moment(v.TimeOfAppointment, "HH:mm").format("hh:mm A") + " - " + moment(v.EndTimeOfAppointment, "HH:mm").format("hh:mm A"),
                                    start: startCombinedDateTime.format('YYYY-MM-DD HH:mm:ss'),
                                    end: endCombinedDateTime.format("YYYY-MM-DD HH:mm:ss"),
                                    description: v.TimeOfAppointment + " - " + v.EndTimeOfAppointment + "<br>" + v.DeceasedFirstName + " " + v.DeceasedMiddleName + " " + v.DeceasedLastName + " ",
                                    status: v.Status.Code
                                });
                            });
                            this.IntermentBookings = bookings;

                            this.RenderCalendar();

                        }
                    });
            },
            RenderCalendar: function () {
                var model = this;
                $('#PreviousButton').prop("disabled", false); // Element(s) are now enabled.
                var threeDaysFromNow = moment().add(3, 'days');
                var nextYear = moment().add(1, 'years');

                const calendarEl = document.getElementById('calendar');
                const calendar = new FullCalendar.Calendar(calendarEl, {
                    initialView: 'dayGridMonth',
                    events: this.IntermentBookings,
                    eventContent: function (arg) {
                        let color;
                        switch (arg.event.extendedProps.status) {
                            case 'INTERMENT_STATUS_PENDING':
                                color = '#fbc658';
                                break;
                            case 'INTERMENT_STATUS_COMPLETED':
                                color = '#66615B';
                                break;
                            case 'INTERMENT_STATUS_APPROVED':
                                color = '#51cbce';
                                break;
                            case 'INTERMENT_STATUS_DONE':
                                color = '#6bd098';
                                break;
                            case 'INTERMENT_STATUS_CANCELLED':
                                color = '#ef8157';
                                break;
                        }
                        return { html: `<div style="background-color: ${color}; color: white; font-size: 10px; width: 100%; padding: 3px; border-radius: 100px; text-align: center">${arg.event.title}</div>` };
                    },
                    editable: false,
                    validRange: {
                        start: threeDaysFromNow.format('YYYY-MM-DD'),
                        end: nextYear.format('YYYY-MM-DD')
                    },
                    dateClick: function (info) {
                        model.PickedDay = "DAYS_" + moment(info.dateStr).format('dddd').toString().toUpperCase();
                        $("#SelectedDate").val(info.dateStr);
                        document.getElementById("TriggerTimeSlotFunction").click();
                        $('#intermentScheduleContainer').addClass('active');
                        model.GetIntermentTimeSlot()
                    },
                    eventDidMount: function (info) {

                        // Adding IDs to the buttons after the calendar is rendered
                        const prevButton = document.querySelector('.fc-prev-button');
                        const nextButton = document.querySelector('.fc-next-button');

                        // Assign IDs to the buttons
                        if (prevButton) {
                            prevButton.id = 'PreviousButton'; // Set ID for Previous button
                        }
                        if (nextButton) {
                            nextButton.id = 'NextButton'; // Set ID for Next button
                        }
                        var tooltip = new bootstrap.Tooltip(info.el, {
                            title: info.event.extendedProps.description,
                            html: true,
                            placement: 'top',
                            trigger: 'hover',
                            container: 'body'
                        });
                    },
                    eventClick: function (info) {
                        alert(info.event.id);
                    },
                    headerToolbar: {
                        left: 'title',
                        right: 'prev,next',
                    }
                });

                calendar.render();
                calendar.updateSize();

                // Always enable Previous and Next buttons
                const enableButtons = () => {
                    $('#PreviousButton').prop('disabled', false); // Ensure buttons are not disabled
                    $('#PreviousButton').removeClass('fc-button-disabled'); // Remove disabled class if it exists
                };

                // Attach event listeners to manage custom functionality
                $('#PreviousButton').on('click', function (event) {
                    event.preventDefault(); // Prevent default navigation
                    enableButtons(); // Ensure buttons are enabled
                });

                // Enable buttons when the calendar is rendered
                enableButtons();

                if (moment(this.CurrentMonth).format('MMMM YYYY') == moment().format('MMMM YYYY')) {
                    $(".fc-prev-button").addClass("previous-disabled");
                    $(".fc-prev-button").prop("disabled", true); // Element(s) are now enabled.
                }
                else {
                    $(".fc-prev-button").removeClass("previous-disabled");
                    $(".fc-prev-button").prop("disabled", false); // Element(s) are now enabled.
                }
            },
            GetAppointmentByProjectCodeMonth: function (direction) {
                var model = this;
                if (direction == "next") {
                    this.CurrentMonth = moment(this.CurrentMonth).format('YYYY-MM-DD');
                    this.CurrentMonth = moment(this.CurrentMonth).add(1, 'months').format('YYYY-MM-DD');
                }
                else if (direction == "previous") {
                    this.CurrentMonth = moment(this.CurrentMonth).format('YYYY-MM-DD');
                    this.CurrentMonth = moment(this.CurrentMonth).subtract(1, 'months').format('YYYY-MM-DD');
                }
                else {
                    this.CurrentMonth = moment(this.CurrentMonth).format('YYYY-MM-DD');
                }

                var selectedDate = moment(this.CurrentMonth).format('L');
                axios.get('../../api/Transaction/GetAppointmentByProjectCodeMonth?projectCode=' + this.ProjectCode + '&currentMonth=' + selectedDate)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            console.log(response.data);
                            var bookings = [];
                            $.each(response.data, function (i, v) {
                                //Start Time
                                const startDate = moment(v.DateOfInterment, "YYYY-MM-DD HH:mm:ss");
                                const startTime = moment(v.TimeOfAppointment, "h:mm A");

                                const startCombinedDateTime = moment(startDate).set({
                                    hour: moment(startTime, 'h:mma').hour(),
                                    minute: moment(startTime, 'h:mma').minute()
                                });

                                //End Time
                                const endDate = moment(v.DateOfInterment, "YYYY-MM-DD HH:mm:ss");
                                const endTime = moment(v.EndTimeOfAppointment, "h:mm A");

                                const endCombinedDateTime = moment(endDate).set({
                                    hour: moment(endTime, 'h:mma').hour(),
                                    minute: moment(endTime, 'h:mma').minute()
                                });

                                bookings.push({
                                    id: v.Id,
                                    title: moment(v.TimeOfAppointment, "HH:mm").format("hh:mm A") + " - " + moment(v.EndTimeOfAppointment, "HH:mm").format("hh:mm A"),
                                    start: startCombinedDateTime.format('YYYY-MM-DD HH:mm:ss'),
                                    end: endCombinedDateTime.format("YYYY-MM-DD HH:mm:ss"),
                                    description: v.TimeOfAppointment + " - " + v.EndTimeOfAppointment + "<br>" + v.DeceasedFirstName + " " + v.DeceasedMiddleName + " " + v.DeceasedLastName + " ",
                                    status: v.Status.Code
                                });
                            });

                            this.IntermentBookings = bookings;

                            var threeDaysFromNow = moment().add(3, 'days');
                            var nextYear = moment().add(1, 'years');

                            const calendarEl = document.getElementById('calendar');
                            const calendar = new FullCalendar.Calendar(calendarEl, {
                                initialView: 'dayGridMonth',
                                initialDate: this.CurrentMonth,
                                events: this.IntermentBookings,
                                eventContent: function (arg) {
                                    let color;
                                    switch (arg.event.extendedProps.status) {
                                        case 'INTERMENT_STATUS_PENDING':
                                            color = '#fbc658';
                                            break;
                                        case 'INTERMENT_STATUS_COMPLETED':
                                            color = '#66615B';
                                            break;
                                        case 'INTERMENT_STATUS_APPROVED':
                                            color = '#51cbce';
                                            break;
                                        case 'INTERMENT_STATUS_DONE':
                                            color = '#6bd098';
                                            break;
                                        case 'INTERMENT_STATUS_CANCELLED':
                                            color = '#ef8157';
                                            break;
                                    }
                                    return { html: `<div style="background-color: ${color}; color: white; font-size: 10px; width: 100%; padding: 3px; border-radius: 100px; text-align: center">${arg.event.title}</div>` };
                                },
                                editable: false,
                                validRange: {
                                    start: threeDaysFromNow.format('YYYY-MM-DD'),
                                    end: nextYear.format('YYYY-MM-DD')
                                },
                                dateClick: function (info) {
                                    model.PickedDay = "DAYS_" + moment(info.dateStr).format('dddd').toString().toUpperCase();
                                    $("#SelectedDate").val(info.dateStr);
                                    document.getElementById("TriggerTimeSlotFunction").click();
                                    $('#intermentScheduleContainer').addClass('active');
                                    model.GetIntermentTimeSlot()
                                },
                                eventDidMount: function (info) {
                                    // Adding IDs to the buttons after the calendar is rendered
                                    const prevButton = document.querySelector('.fc-prev-button');
                                    const nextButton = document.querySelector('.fc-next-button');

                                    // Assign IDs to the buttons
                                    if (prevButton) {
                                        prevButton.id = 'PreviousButton'; // Set ID for Previous button
                                    }
                                    if (nextButton) {
                                        nextButton.id = 'NextButton'; // Set ID for Next button
                                    }

                                    var tooltip = new bootstrap.Tooltip(info.el, {
                                        title: info.event.extendedProps.description,
                                        html: true,
                                        placement: 'top',
                                        trigger: 'hover',
                                        container: 'body'
                                    });
                                },
                                eventClick: function (info) {
                                    alert(info.event.id);
                                },
                                headerToolbar: {
                                    left: 'title',
                                    right: 'prev,next',
                                }
                            });

                            calendar.render();
                            calendar.updateSize();

                            // Always enable Previous and Next buttons
                            const enableButtons = () => {
                                $('#PreviousButton').prop('disabled', false); // Ensure buttons are not disabled
                                $('#PreviousButton').removeClass('fc-button-disabled'); // Remove disabled class if it exists
                            };

                            // Attach event listeners to manage custom functionality
                            $('#PreviousButton').on('click', function (event) {
                                event.preventDefault(); // Prevent default navigation
                                enableButtons(); // Ensure buttons are enabled
                            });

                            // Enable buttons when the calendar is rendered
                            enableButtons();

                            if (moment(this.CurrentMonth).format('MMMM YYYY') == moment().format('MMMM YYYY')) {
                                $(".fc-prev-button").addClass("previous-disabled");
                                $(".fc-prev-button").prop("disabled", true); // Element(s) are now enabled.
                            }
                            else {
                                $(".fc-prev-button").removeClass("previous-disabled");
                                $(".fc-prev-button").prop("disabled", false); // Element(s) are now enabled.
                            }
                        }
                    });
            },
            CheckIntermentService: function () {
                var project = this.ProjectCode;

                axios.get('../../api/Transaction/GetReferenceByReferenceType?referenceTypeCode=INTERMENT_STANDARD')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var hasStandardInterment = false;
                            $.each(response.data, function (i, v) {
                                if (v.Name == project) {
                                    hasStandardInterment = true;
                                    return false;
                                }
                            });

                            this.HasStandardInterment = hasStandardInterment;
                        }
                    });


                axios.get('../../api/Transaction/GetReferenceByReferenceType?referenceTypeCode=INTERMENT_PREMIUM')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var hasPremiumInterment = false;
                            $.each(response.data, function (i, v) {
                                if (v.Name == project) {
                                    hasPremiumInterment = true;
                                    return false;
                                }
                            });
                            this.HasPremiumInterment = hasPremiumInterment;
                        }
                    });

            },
        },
        mounted: function () {
            this.GetProjects();
            // Set up the client-side function to handle notifications
            const self = this; 

            //LIVE NOTIFICATION
            // Connect to the SignalR hub
            var intermentHub = $.connection.intermentBookingHub;

            intermentHub.client.receiveNotification = function (groupName, IsSuccess, messageNotification) {
                if (IsSuccess) {
                    var messageNotifications = [messageNotification];
                    appNotifier.Show('primary', 'ANNOUNCEMENT', messageNotifications);

                    if (self.CurrentMonth == moment().format('YYYY-MM-DD')) {
                        self.GetAppointmentByProjectCode();
                    }
                    else {
                        self.GetAppointmentByProjectCodeMonth();
                    }
                }
            };

            // Start the connection
            $.connection.hub.start().done(function () {
                intermentHub.server.joinGroup("intermentAdmin");
                console.log("Connected to SignalR hub and joined interment admin group.");
            }).fail(function (err) {
                console.log("Could not connect: " + err);
            });

            $(document).on('click', '#NextButton', function () {
                self.GetAppointmentByProjectCodeMonth("next");
            });
            $(document).on('click', '#PreviousButton', function () {
                self.GetAppointmentByProjectCodeMonth("previous");

            });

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
                dateFormat: "mm/dd/yy", // Set the date format to YYYY-MM-DD
            });

            this.GetProjectCodes();
        },
        computed: {
            TransactionSummaryTotal: function () {
                var result = 0;
                var totalServices = 0;
                var discount = 0;

                //totalServices = this.SelectedFees.reduce((total, item) => total + item.Amount, 0);

                discount = numeral(this.DiscountAmount).value();

                result = numeral(this.TransactionSummarySubTotal).value() - discount;

                result = numeral(result).format('0,0.00');

                return result;
            },
            TransactionSummarySubTotal: function () {
                var result = 0;
                var totalServices = 0;

                totalServices = this.SelectedFees.reduce((total, item) => total + item.Amount, 0);

                result = this.ContractDetails.Balance + totalServices;

                result = numeral(result).format('0,0.00');

                return result;
            }
        }

    });



    //For Deceased #1
    $('#DateOfInterment').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails.DateOfInterment = $('#DateOfInterment').val();
        }
    })


    $('#DateOfBirth').change(function () {
        model.IntermentAppointmentDetails.DateOfBirth = $('#DateOfBirth').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails.Age = age;
        } else {
            model.IntermentAppointmentDetails.Age = 0;
            model.IntermentAppointmentDetails.MarbleDate = '';
        }
    })

    $('#DateOfDeath').change(function () {
        model.IntermentAppointmentDetails.DateOfDeath = $('#DateOfDeath').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails.Age = age;
        } else {
            model.IntermentAppointmentDetails.Age = 0;
            model.IntermentAppointmentDetails.MarbleDate = '';
        }
    })

    //For Deceased #2
    $('#DateOfInterment2').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails2.DateOfInterment = $('#DateOfInterment2').val();
        }
    })

    $('#DateOfBirth2').change(function () {
        model.IntermentAppointmentDetails2.DateOfBirth = $('#DateOfBirth2').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath2').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails2.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails2.Age = age;
        } else {
            model.IntermentAppointmentDetails2.Age = 0;
            model.IntermentAppointmentDetails2.MarbleDate = '';
        }
    })

    $('#DateOfDeath2').change(function () {
        model.IntermentAppointmentDetails2.DateOfDeath = $('#DateOfDeath2').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth2').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails2.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails2.Age = age;
        } else {
            model.IntermentAppointmentDetails2.Age = 0;
            model.IntermentAppointmentDetails2.MarbleDate = '';
        }
    })

    //For Deceased #3
    $('#DateOfInterment3').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails3.DateOfInterment = $('#DateOfInterment3').val();
        }
    })

    $('#DateOfBirth3').change(function () {
        model.IntermentAppointmentDetails3.DateOfBirth = $('#DateOfBirth3').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath3').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails3.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails3.Age = age;
        } else {
            model.IntermentAppointmentDetails3.Age = 0;
            model.IntermentAppointmentDetails3.MarbleDate = '';
        }
    })

    $('#DateOfDeath3').change(function () {
        model.IntermentAppointmentDetails3.DateOfDeath = $('#DateOfDeath3').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth3').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails3.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails3.Age = age;
        } else {
            model.IntermentAppointmentDetails3.Age = 0;
            model.IntermentAppointmentDetails3.MarbleDate = '';
        }
    })

    //For Deceased #4
    $('#DateOfInterment4').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails4.DateOfInterment = $('#DateOfInterment4').val();
        }
    })

    $('#DateOfBirth4').change(function () {
        model.IntermentAppointmentDetails4.DateOfBirth = $('#DateOfBirth4').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath4').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails4.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails4.Age = age;
        } else {
            model.IntermentAppointmentDetails4.Age = 0;
            model.IntermentAppointmentDetails4.MarbleDate = '';
        }
    })

    $('#DateOfDeath4').change(function () {
        model.IntermentAppointmentDetails4.DateOfDeath = $('#DateOfDeath4').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth4').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails4.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails4.Age = age;
        } else {
            model.IntermentAppointmentDetails4.Age = 0;
            model.IntermentAppointmentDetails4.MarbleDate = '';
        }
    })


    //For Deceased #5
    $('#DateOfInterment5').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails5.DateOfInterment = $('#DateOfInterment5').val();
        }
    })

    $('#DateOfBirth5').change(function () {
        model.IntermentAppointmentDetails5.DateOfBirth = $('#DateOfBirth5').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath5').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails5.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails5.Age = age;
        } else {
            model.IntermentAppointmentDetails5.Age = 0;
            model.IntermentAppointmentDetails5.MarbleDate = '';
        }
    })

    $('#DateOfDeath5').change(function () {
        model.IntermentAppointmentDetails5.DateOfDeath = $('#DateOfDeath5').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth5').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails5.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails5.Age = age;
        } else {
            model.IntermentAppointmentDetails5.Age = 0;
            model.IntermentAppointmentDetails5.MarbleDate = '';
        }
    })


    //For Deceased #6
    $('#DateOfInterment6').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails6.DateOfInterment = $('#DateOfInterment6').val();
        }
    })

    $('#DateOfBirth6').change(function () {
        model.IntermentAppointmentDetails6.DateOfBirth = $('#DateOfBirth6').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath6').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails6.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails6.Age = age;
        } else {
            model.IntermentAppointmentDetails6.Age = 0;
            model.IntermentAppointmentDetails6.MarbleDate = '';
        }
    })

    $('#DateOfDeath6').change(function () {
        model.IntermentAppointmentDetails6.DateOfDeath = $('#DateOfDeath6').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth6').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails6.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails6.Age = age;
        } else {
            model.IntermentAppointmentDetails6.Age = 0;
            model.IntermentAppointmentDetails6.MarbleDate = '';
        }
    })
})