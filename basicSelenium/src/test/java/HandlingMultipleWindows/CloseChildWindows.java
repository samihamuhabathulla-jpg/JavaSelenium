package HandlingMultipleWindows;
import java.time.Duration;
import java.util.Set;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

public class CloseChildWindows {

	public static void main(String[] args) {
		WebDriver driver=new ChromeDriver();
		driver.manage().window().maximize();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
		
		driver.get("https://www.leafground.com/window.xhtml");
		String parentwindow=driver.getWindowHandle();
		System.out.println(parentwindow);
		
		Set <String> allwindowhandles=driver.getWindowHandles();
		System.out.println("Count of windows: "+allwindowhandles.size());
		
		driver.findElement(By.id("j_idt88:j_idt93")).click();
		
		Set <String> newallwindowhandles=driver.getWindowHandles();
		System.out.println("New Count of windows: "+newallwindowhandles.size());
		
		  for (String id : allwindowhandles) {

	            if (!id.equals(parentwindow)) {   
	                driver.switchTo().window(id);
	                driver.close();
	            }
	        }
			
	driver.switchTo().window(parentwindow);
    System.out.println("Only child windows closed!");

		}

}