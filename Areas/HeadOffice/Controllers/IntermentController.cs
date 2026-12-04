using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Web;
using System.Web.Mvc;
using System.Web.WebPages;


namespace ForestLake.BPS.Web.Areas.HeadOffice.Controllers
{
    public class IntermentController : Controller
    {
        private readonly byte[] _key = Encoding.UTF8.GetBytes("PocholoDSlayerrr"); // Ensure this is 16, 24, or 32 bytes
        private readonly byte[] _iv = Encoding.UTF8.GetBytes("PocholoDSlayerrr"); // Ensure this is 16 bytes


        private readonly IAppConfigRepository _appConfigRepository;

        public IntermentController()
        {
            AppDbContext context = new AppDbContext();
            _appConfigRepository = new AppConfigRepository(context);
        }
        // GET: HeadOffice/Interment
        public ActionResult Index()
        {
            return View();
        }
        public ActionResult Schedule()
        {
            decimal discountPercentage = 0;
            int daysRestriction = 30;

            discountPercentage = _appConfigRepository.GetCode("DISCOUNT_PWD_SC").Value.AsDecimal();
            daysRestriction = _appConfigRepository.GetCode("INTERMENT_AT_NEED_RESTRICTION").Value.AsInt32();

            ViewBag.PWDSCDiscountPercentage = discountPercentage;
            ViewBag.AtNeedDaysRestiction = daysRestriction;
            return View();
        }
        public ActionResult ScheduleSetup()
        {
            return View();
        }
        public ActionResult Bookings()
        {
            return View();
        }
        public ActionResult Details()
        {
            return View();
        }
        public ActionResult IntermentLocationPreparation()
        {
            return View();
        }
        public ActionResult VaultPreparations()
        {
            return View();
        }
        public ActionResult GravesitePreparations()
        {
            return View();
        }
        public ActionResult IntermentProgramPreparations()
        {
            return View();
        }
        public ActionResult CustomerSurvey()
        {
            return View();
        }
        public ActionResult Workflow()
        {
            ViewBag.ProjectCode = Request.QueryString["ProjectCode"];
            ViewBag.AppointmentId = Request.QueryString["Id"];
            ViewBag.PurchaseAgreementNumber = Request.QueryString["PurchaseAgreementNumber"];

            return View();
        }

        //WORKFLOW PRE INTERMENT
        public ActionResult PreIntermentOrderForm()
        {
            ViewBag.ProjectCode = Request.QueryString["ProjectCode"];
            ViewBag.AppointmentId = Request.QueryString["Id"];
            ViewBag.PurchaseAgreementNumber = Request.QueryString["PurchaseAgreementNumber"];

            return View();
        }
        public ActionResult PreIntermentMarbleEngravingForm()
        {
            ViewBag.ProjectCode = Request.QueryString["ProjectCode"];
            ViewBag.AppointmentId = Request.QueryString["Id"];
            ViewBag.PurchaseAgreementNumber = Request.QueryString["PurchaseAgreementNumber"];

            return View();
        }
        public ActionResult PreIntermentVaultPreparations()
        {
            ViewBag.ProjectCode = Request.QueryString["ProjectCode"];
            ViewBag.AppointmentId = Request.QueryString["Id"];
            ViewBag.PurchaseAgreementNumber = Request.QueryString["PurchaseAgreementNumber"];

            return View();
        }
        public String EncryptText(string text)
        {
            var encryptionService = new EncryptionService(_key, _iv);
            string encryptedText = encryptionService.Encrypt(text);

            return encryptedText;
        }
    }
    public class EncryptionService
    {
        private readonly byte[] _key; // Key should be securely generated and stored
        private readonly byte[] _iv; // Initialization vector

        public EncryptionService(byte[] key, byte[] iv)
        {
            _key = key;
            _iv = iv;
        }

        public string Encrypt(string plainText)
        {
            using (Aes aes = Aes.Create())
            {
                aes.Key = _key;
                aes.IV = _iv;

                using (var encryptor = aes.CreateEncryptor(aes.Key, aes.IV))
                using (var ms = new MemoryStream())
                {
                    using (var cs = new CryptoStream(ms, encryptor, CryptoStreamMode.Write))
                    {
                        using (var sw = new StreamWriter(cs))
                        {
                            sw.Write(plainText);
                        }
                        return Convert.ToBase64String(ms.ToArray());
                    }
                }
            }
        }

        public string Decrypt(string base64Encrypted)
        {
            // Trim and validate Base64 string
            base64Encrypted = base64Encrypted.Trim();

            try
            {
                byte[] encryptedBytes = Convert.FromBase64String(base64Encrypted);

                using (Aes aes = Aes.Create())
                {
                    aes.Key = _key;
                    aes.IV = _iv;

                    using (var decryptor = aes.CreateDecryptor(aes.Key, aes.IV))
                    using (var ms = new MemoryStream(encryptedBytes))
                    using (var cs = new CryptoStream(ms, decryptor, CryptoStreamMode.Read))
                    using (var sr = new StreamReader(cs))
                    {
                        return sr.ReadToEnd();
                    }
                }
            }
            catch (FormatException)
            {
                throw new InvalidOperationException("Decryption failed due to invalid Base64 string.");
            }
            catch (CryptographicException)
            {
                throw new InvalidOperationException("Decryption failed due to an error in the decryption process.");
            }
        }

        private string CleanBase64String(string base64String)
        {
            base64String = base64String.Replace(" ", "").Trim();
            int mod4 = base64String.Length % 4;
            if (mod4 > 0)
            {
                base64String += new string('=', 4 - mod4);
            }
            return base64String;
        }
    }
}